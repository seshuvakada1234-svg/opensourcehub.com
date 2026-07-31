import React, { createContext, useContext, useState, useEffect, useRef, useCallback, ReactNode } from 'react';
import { AnyItem } from '../types';
import { apiClient } from '../services/apiClient';

export interface SearchContextType {
  query: string;
  debouncedQuery: string;
  typeFilter: 'all' | 'model' | 'agent' | 'project' | 'company';
  categoryFilter: string;
  languageFilter: string;
  licenseFilter: string;
  companyFilter: string;
  isOpenSourceOnly: boolean;
  sortBy: 'relevance' | 'trending' | 'stars' | 'downloads' | 'updated';

  items: AnyItem[];
  allBaseItems: AnyItem[];
  isLoading: boolean;
  isSearching: boolean;
  apiError: string | null;
  errorType: 'network' | 'server' | 'api' | null;
  lastSyncedAt: string | null;

  setQuery: (q: string) => void;
  setTypeFilter: (type: 'all' | 'model' | 'agent' | 'project' | 'company') => void;
  setCategoryFilter: (cat: string) => void;
  setLanguageFilter: (lang: string) => void;
  setLicenseFilter: (lic: string) => void;
  setCompanyFilter: (comp: string) => void;
  setIsOpenSourceOnly: (os: boolean) => void;
  setSortBy: (sort: 'relevance' | 'trending' | 'stars' | 'downloads' | 'updated') => void;

  executeSearch: (searchQ?: string, force?: boolean, sourceComponent?: string) => Promise<void>;
  resetFilters: () => void;
  retrySearch: () => void;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export function getSearchParamsFromUrl() {
  if (typeof window === 'undefined') {
    return {
      q: '',
      type: 'all' as const,
      category: 'all',
      lang: 'All Languages',
      license: 'All Licenses',
      company: '',
      os: false,
      sort: 'relevance' as const
    };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    q: params.get('q') || '',
    type: ((params.get('type') as any) || 'all') as 'all' | 'model' | 'agent' | 'project' | 'company',
    category: params.get('category') || 'all',
    lang: params.get('lang') || params.get('language') || 'All Languages',
    license: params.get('license') || params.get('lic') || 'All Licenses',
    company: params.get('company') || '',
    os: params.get('os') === 'true',
    sort: ((params.get('sort') as any) || 'relevance') as 'relevance' | 'trending' | 'stars' | 'downloads' | 'updated'
  };
}

export const SearchProvider: React.FC<{ children: ReactNode; initialItems?: AnyItem[] }> = ({
  children,
  initialItems = []
}) => {
  const urlParams = getSearchParamsFromUrl();

  const [query, setQueryState] = useState<string>(urlParams.q);
  const [debouncedQuery, setDebouncedQuery] = useState<string>(urlParams.q);
  const [typeFilter, setTypeFilter] = useState<'all' | 'model' | 'agent' | 'project' | 'company'>(urlParams.type);
  const [categoryFilter, setCategoryFilter] = useState<string>(urlParams.category);
  const [languageFilter, setLanguageFilter] = useState<string>(urlParams.lang);
  const [licenseFilter, setLicenseFilter] = useState<string>(urlParams.license);
  const [companyFilter, setCompanyFilter] = useState<string>(urlParams.company);
  const [isOpenSourceOnly, setIsOpenSourceOnly] = useState<boolean>(urlParams.os);
  const [sortBy, setSortBy] = useState<'relevance' | 'trending' | 'stars' | 'downloads' | 'updated'>(urlParams.sort);

  const [items, setItems] = useState<AnyItem[]>(initialItems);
  const [allBaseItems, setAllBaseItems] = useState<AnyItem[]>(initialItems);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [errorType, setErrorType] = useState<'network' | 'server' | 'api' | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(new Date().toISOString());

  // Refs to avoid unnecessaryCallback re-creations and duplicate re-renders
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const apiErrorRef = useRef(apiError);
  apiErrorRef.current = apiError;
  const isLoadingRef = useRef(isLoading);
  isLoadingRef.current = isLoading;
  const queryRef = useRef(query);
  queryRef.current = query;
  const debouncedQueryRef = useRef(debouncedQuery);
  debouncedQueryRef.current = debouncedQuery;

  // Race condition management & Request cancellation refs
  const requestCounter = useRef<number>(0);
  const latestRequestId = useRef<string>('');
  const latestSuccessfulRequestId = useRef<string>('');
  const activeAbortController = useRef<AbortController | null>(null);
  const lastExecutedSearchKey = useRef<string>('');
  const isInitialMount = useRef<boolean>(true);

  // Sync initial items if provided
  useEffect(() => {
    if (initialItems && initialItems.length > 0 && items.length === 0) {
      setItems(initialItems);
      setAllBaseItems(initialItems);
    }
  }, [initialItems]);

  // Execute Search Function with cancellation, stale response prevention, component source logging, and call stack trace
  const executeSearch = useCallback(
    async (searchQ?: string, force: boolean = false, sourceComponent: string = 'SearchContext:Default') => {
      const targetQ = searchQ !== undefined ? searchQ : debouncedQueryRef.current;
      const normalizedQ = targetQ.trim();
      const searchKey = `${normalizedQ}`;

      const callStack = new Error().stack || 'No stack trace available';
      console.log(`[Search Trigger] Initiated by [${sourceComponent}] for query: "${normalizedQ}". Call stack:\n${callStack}`);

      // Prevent duplicate searches from useEffect, auto-sync, or multiple event handlers
      if (
        !force &&
        searchKey === lastExecutedSearchKey.current &&
        itemsRef.current.length > 0 &&
        !apiErrorRef.current &&
        !isLoadingRef.current
      ) {
        console.log(`[Search] Skipping duplicate search for query: "${normalizedQ}" (by [${sourceComponent}])`);
        return;
      }

      // Cancel older active requests if multiple requests are running
      if (activeAbortController.current) {
        console.log(
          `[Search] Cancelling older in-flight request (${latestRequestId.current}) before launching new request for "${normalizedQ}" (by [${sourceComponent}])`
        );
        activeAbortController.current.abort();
      }

      const controller = new AbortController();
      activeAbortController.current = controller;

      requestCounter.current += 1;
      const requestId = `req_${requestCounter.current}`;
      latestRequestId.current = requestId;

      const startTime = new Date().toISOString();
      const startMs = Date.now();

      setIsLoading(true);
      setIsSearching(true);

      let isSuccess = false;
      let failureReason: string | false = false;
      let isCancelled = false;
      let isStale = false;

      try {
        const res = await apiClient.search(
          { q: normalizedQ },
          { signal: controller.signal, requestId, source: sourceComponent }
        );

        const finishTime = new Date().toISOString();
        const duration = Date.now() - startMs;

        isCancelled = controller.signal.aborted || res.isAborted === true;
        isStale = requestId !== latestRequestId.current;

        if (isCancelled || isStale) {
          console.log(
            `[Search Log] Request ID: ${requestId} | Initiated by: [${sourceComponent}] | Query: "${normalizedQ}" | Start: ${startTime} | Finish: ${finishTime} (${duration}ms) | Cancelled: ${isCancelled} | Ignored (stale): ${isStale} | Success: false | Failure: ${isCancelled ? 'Aborted for newer request' : 'Stale response'}`
          );
          return;
        }

        if (res.apiError) {
          failureReason = res.apiError;
          isSuccess = false;
        } else {
          isSuccess = true;
        }

        // Only update the UI if the response belongs to the latest request
        if (requestId === latestRequestId.current) {
          if (isSuccess && res.items) {
            latestSuccessfulRequestId.current = requestId;
            lastExecutedSearchKey.current = searchKey;

            // Update items ONLY when new successful response arrives (keep previous results visible until now)
            setItems(res.items);
            setAllBaseItems(res.items);
            setApiError(null);
            setErrorType(null);
            if (res.lastSyncedAt) setLastSyncedAt(res.lastSyncedAt);

            console.log(
              `[Search Log] Request ID: ${requestId} | Initiated by: [${sourceComponent}] | Query: "${normalizedQ}" | Start: ${startTime} | Finish: ${finishTime} (${duration}ms) | Cancelled: false | Ignored (stale): false | Success: true | Failure: false`
            );
          } else if (!isSuccess) {
            // Never overwrite successful results with failed requests!
            console.log(
              `[Search Log] Request ID: ${requestId} | Initiated by: [${sourceComponent}] | Query: "${normalizedQ}" | Start: ${startTime} | Finish: ${finishTime} (${duration}ms) | Cancelled: false | Ignored (stale): false | Success: false | Failure: ${failureReason}`
            );

            // Only display the network error if every retry fails or there are zero items
            if (itemsRef.current.length === 0) {
              setApiError(res.apiError || 'Search request failed');
              setErrorType(res.errorType || 'network');
            } else {
              console.warn(
                `[Search] Retaining ${itemsRef.current.length} previous items on UI despite search error: ${failureReason}`
              );
            }
          }
        } else {
          console.log(
            `[Search Log] Request ID: ${requestId} | Initiated by: [${sourceComponent}] | Query: "${normalizedQ}" | Start: ${startTime} | Finish: ${finishTime} (${duration}ms) | Cancelled: ${isCancelled} | Ignored (stale): true | Success: ${isSuccess} | Failure: ${failureReason}`
          );
        }
      } catch (err: any) {
        const finishTime = new Date().toISOString();
        const duration = Date.now() - startMs;
        const isAbort = err.name === 'AbortError' || controller.signal.aborted;

        isCancelled = isAbort;
        isStale = requestId !== latestRequestId.current;
        failureReason = isAbort ? 'Aborted' : err?.message || 'Unexpected search error';

        console.log(
          `[Search Log] Request ID: ${requestId} | Initiated by: [${sourceComponent}] | Query: "${normalizedQ}" | Start: ${startTime} | Finish: ${finishTime} (${duration}ms) | Cancelled: ${isCancelled} | Ignored (stale): ${isStale} | Success: false | Failure: ${failureReason}`
        );
      } finally {
        if (requestId === latestRequestId.current) {
          setIsLoading(false);
          setIsSearching(false);
          activeAbortController.current = null;
        }
      }
    },
    []
  );

  // Debounce search input by 500ms when query changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  // Sync search state to URL parameters
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (typeFilter !== 'all') params.set('type', typeFilter);
    if (categoryFilter !== 'all') params.set('category', categoryFilter);
    if (languageFilter !== 'All Languages') params.set('lang', languageFilter);
    if (licenseFilter !== 'All Licenses') params.set('license', licenseFilter);
    if (companyFilter) params.set('company', companyFilter);
    if (isOpenSourceOnly) params.set('os', 'true');
    if (sortBy !== 'relevance') params.set('sort', sortBy);

    const searchStr = params.toString();
    const path = window.location.pathname;
    const isSearchPath = path === '/search' || searchStr.length > 0;
    const targetPath = isSearchPath ? '/search' : path;
    const newUrl = searchStr ? `${targetPath}?${searchStr}` : targetPath;
    const currentUrl = window.location.pathname + window.location.search;

    if (currentUrl !== newUrl) {
      window.history.replaceState(null, '', newUrl);
    }
  }, [query, typeFilter, categoryFilter, languageFilter, licenseFilter, companyFilter, isOpenSourceOnly, sortBy]);

  // Listen for browser popstate (back/forward) events to sync search state
  useEffect(() => {
    const handlePopState = () => {
      const parsed = getSearchParamsFromUrl();
      setQueryState(parsed.q);
      setDebouncedQuery(parsed.q);
      setTypeFilter(parsed.type);
      setCategoryFilter(parsed.category);
      setLanguageFilter(parsed.lang);
      setLicenseFilter(parsed.license);
      setCompanyFilter(parsed.company);
      setIsOpenSourceOnly(parsed.os);
      setSortBy(parsed.sort);
      executeSearch(parsed.q, true, 'SearchContext:PopState');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [executeSearch]);

  // Trigger search when debouncedQuery changes or on initial mount ONCE
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      executeSearch(debouncedQuery, true, 'SearchContext:InitialMount');
      return;
    }
    executeSearch(debouncedQuery, false, 'SearchContext:DebouncedQueryChange');
  }, [debouncedQuery, executeSearch]);

  const setQuery = useCallback((q: string) => {
    setQueryState(q);
  }, []);

  const resetFilters = useCallback(() => {
    setQueryState('');
    setDebouncedQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setLanguageFilter('All Languages');
    setLicenseFilter('All Licenses');
    setCompanyFilter('');
    setIsOpenSourceOnly(false);
    setSortBy('relevance');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/search');
    }
    executeSearch('', true, 'SearchContext:ResetFilters');
  }, [executeSearch]);

  const retrySearch = useCallback(() => {
    executeSearch(debouncedQueryRef.current, true, 'SearchContext:RetrySearch');
  }, [executeSearch]);

  return (
    <SearchContext.Provider
      value={{
        query,
        debouncedQuery,
        typeFilter,
        categoryFilter,
        languageFilter,
        licenseFilter,
        companyFilter,
        isOpenSourceOnly,
        sortBy,

        items,
        allBaseItems,
        isLoading,
        isSearching,
        apiError,
        errorType,
        lastSyncedAt,

        setQuery,
        setTypeFilter,
        setCategoryFilter,
        setLanguageFilter,
        setLicenseFilter,
        setCompanyFilter,
        setIsOpenSourceOnly,
        setSortBy,

        executeSearch,
        resetFilters,
        retrySearch
      }}
    >
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = (): SearchContextType => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
};

export default SearchContext;
