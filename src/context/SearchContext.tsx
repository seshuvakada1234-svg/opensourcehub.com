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

  executeSearch: (searchQ?: string, force?: boolean) => Promise<void>;
  resetFilters: () => void;
  retrySearch: () => void;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export const SearchProvider: React.FC<{ children: ReactNode; initialItems?: AnyItem[] }> = ({
  children,
  initialItems = []
}) => {
  const [query, setQueryState] = useState<string>('');
  const [debouncedQuery, setDebouncedQuery] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'model' | 'agent' | 'project' | 'company'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [languageFilter, setLanguageFilter] = useState<string>('All Languages');
  const [licenseFilter, setLicenseFilter] = useState<string>('All Licenses');
  const [companyFilter, setCompanyFilter] = useState<string>('');
  const [isOpenSourceOnly, setIsOpenSourceOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'relevance' | 'trending' | 'stars' | 'downloads' | 'updated'>('relevance');

  const [items, setItems] = useState<AnyItem[]>(initialItems);
  const [allBaseItems, setAllBaseItems] = useState<AnyItem[]>(initialItems);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [errorType, setErrorType] = useState<'network' | 'server' | 'api' | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(new Date().toISOString());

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

  // Debounce search input by 500ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  // Execute Search Function with cancellation, stale response prevention, and logging
  const executeSearch = useCallback(
    async (searchQ?: string, force: boolean = false) => {
      const targetQ = searchQ !== undefined ? searchQ : debouncedQuery;
      const normalizedQ = targetQ.trim();
      const searchKey = `${normalizedQ}`;

      // Prevent duplicate searches from useEffect, auto-sync, refresh timers, or multiple event handlers
      if (
        !force &&
        searchKey === lastExecutedSearchKey.current &&
        items.length > 0 &&
        !apiError &&
        !isLoading
      ) {
        console.log(`[Search] Skipping duplicate search for query: "${normalizedQ}"`);
        return;
      }

      // Cancel older active requests if multiple requests are running
      if (activeAbortController.current) {
        console.log(`[Search] Cancelling older in-flight request before launching new search for "${normalizedQ}"`);
        activeAbortController.current.abort();
      }

      const controller = new AbortController();
      activeAbortController.current = controller;

      requestCounter.current += 1;
      const requestId = `req_${Date.now()}_${requestCounter.current}`;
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
          { signal: controller.signal, requestId }
        );

        const finishTime = new Date().toISOString();
        const duration = Date.now() - startMs;

        isCancelled = controller.signal.aborted || res.isAborted === true;
        isStale = requestId !== latestRequestId.current;

        if (isCancelled || isStale) {
          console.log(
            `[Search Log] Request ID: ${requestId} | Query: "${normalizedQ}" | Start: ${startTime} | Finish: ${finishTime} (${duration}ms) | Cancelled: ${isCancelled} | Ignored (stale): ${isStale} | Success: false | Failure: ${isCancelled ? 'Aborted' : 'Stale response'}`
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
              `[Search Log] Request ID: ${requestId} | Query: "${normalizedQ}" | Start: ${startTime} | Finish: ${finishTime} (${duration}ms) | Cancelled: false | Ignored (stale): false | Success: true | Failure: false`
            );
          } else if (!isSuccess) {
            // Never overwrite successful results with failed requests!
            console.log(
              `[Search Log] Request ID: ${requestId} | Query: "${normalizedQ}" | Start: ${startTime} | Finish: ${finishTime} (${duration}ms) | Cancelled: false | Ignored (stale): false | Success: false | Failure: ${failureReason}`
            );

            // Only display the network error if every retry fails or there are zero items
            if (items.length === 0) {
              setApiError(res.apiError || 'Search request failed');
              setErrorType(res.errorType || 'network');
            } else {
              console.warn(
                `[Search] Retaining ${items.length} previous items on UI despite search error: ${failureReason}`
              );
            }
          }
        } else {
          console.log(
            `[Search Log] Request ID: ${requestId} | Query: "${normalizedQ}" | Start: ${startTime} | Finish: ${finishTime} (${duration}ms) | Cancelled: ${isCancelled} | Ignored (stale): true | Success: ${isSuccess} | Failure: ${failureReason}`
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
          `[Search Log] Request ID: ${requestId} | Query: "${normalizedQ}" | Start: ${startTime} | Finish: ${finishTime} (${duration}ms) | Cancelled: ${isCancelled} | Ignored (stale): ${isStale} | Success: false | Failure: ${failureReason}`
        );
      } finally {
        if (requestId === latestRequestId.current) {
          setIsLoading(false);
          setIsSearching(false);
        }
      }
    },
    [debouncedQuery, items.length, apiError, isLoading]
  );

  // Trigger search when debouncedQuery changes
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      executeSearch(debouncedQuery, true);
      return;
    }
    executeSearch(debouncedQuery, false);
  }, [debouncedQuery]);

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
    executeSearch('', true);
  }, [executeSearch]);

  const retrySearch = useCallback(() => {
    executeSearch(debouncedQuery, true);
  }, [debouncedQuery, executeSearch]);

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
