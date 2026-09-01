import React, { useState, useEffect } from 'react';
import { ModelItem } from '../types';
import { RepoIntelligenceDetail, RepoDetailData } from './RepoIntelligenceDetail';
import { apiClient } from '../services/apiClient';

interface ModelDetailProps {
  model: ModelItem;
  onBack: () => void;
  onBookmark: (id: string) => void;
  isBookmarked: boolean;
  onSelectTab: (tab: string, param?: string) => void;
  allModels?: ModelItem[];
  onSelectModel?: (slug: string) => void;
}

export const ModelDetailPage: React.FC<ModelDetailProps> = ({
  model,
  onBack,
  onBookmark,
  isBookmarked,
  onSelectTab,
  allModels = [],
  onSelectModel
}) => {
  const [liveCard, setLiveCard] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    if (model.hfUrl && model.hfUrl.includes('huggingface.co')) {
      const modelId = model.hfUrl.replace('https://huggingface.co/', '');
      apiClient.getHuggingFaceDetails(modelId)
        .then((res) => {
          if (isMounted && res.card && res.card !== 'No official data available.') {
            setLiveCard(res.card);
          }
        })
        .catch((err) => console.warn('HuggingFace card load error', err));
    }
    return () => {
      isMounted = false;
    };
  }, [model.hfUrl]);

  const repoData: RepoDetailData = {
    id: model.id,
    name: model.name,
    company: model.company,
    companyId: model.companyId,
    description: model.description,
    fullDescription: model.fullDescription,
    category: model.category || 'AI Models',
    tags: model.tags || [],
    stars: model.stars || model.likes || 0,
    forks: model.forks || 0,
    downloads: model.downloads || 0,
    language: model.supportedLanguages?.[0] || 'Python',
    framework: model.category || 'AI Model',
    license: model.license || 'Open Source',
    repoUrl: model.repoUrl || (model.hfUrl?.includes('github.com') ? model.hfUrl : undefined),
    websiteUrl: model.websiteUrl || model.hfUrl,
    docsUrl: model.hfUrl || model.websiteUrl,
    demoUrl: undefined,
    installation: model.installation?.ollama || model.installation?.python || model.installation?.vllm || model.installation?.docker || (model.slug ? `ollama run ${model.slug}` : undefined),
    installationOptions: model.installation,
    features: model.modelSizes && model.modelSizes.length > 0 ? model.modelSizes.map((s) => `Parameter Size: ${s}`) : undefined,
    supportedModels: model.modelSizes,
    logo: model.logo,
    isOpenSource: model.isOpenSource,
    readmeMarkdown: liveCard || model.fullDescription || model.description,
    slug: model.slug || model.name.toLowerCase().replace(/\s+/g, '-'),
    type: 'model'
  };

  return (
    <RepoIntelligenceDetail
      item={repoData}
      onBack={onBack}
      onBookmark={onBookmark}
      isBookmarked={isBookmarked}
      onSelectTab={onSelectTab}
      allProjects={allModels}
      onSelectItem={(item) => {
        if (onSelectModel) {
          onSelectModel(item.slug || item.id);
        }
      }}
    />
  );
};
