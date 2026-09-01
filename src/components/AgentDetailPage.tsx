import React from 'react';
import { AgentItem } from '../types';
import { RepoIntelligenceDetail, RepoDetailData } from './RepoIntelligenceDetail';

interface AgentDetailProps {
  agent: AgentItem;
  onBack: () => void;
  onBookmark: (id: string) => void;
  isBookmarked: boolean;
  onSelectTab: (tab: string, param?: string) => void;
  allProjects?: any[];
  onSelectItem?: (item: any) => void;
}

export const AgentDetailPage: React.FC<AgentDetailProps> = ({
  agent,
  onBack,
  onBookmark,
  isBookmarked,
  onSelectTab,
  allProjects = [],
  onSelectItem
}) => {
  const repoData: RepoDetailData = {
    id: agent.id,
    name: agent.name,
    company: agent.company,
    companyId: agent.companyId,
    description: agent.description,
    fullDescription: agent.fullDescription,
    category: agent.category || 'AI Agents',
    tags: agent.tags || [],
    stars: agent.stars || 0,
    forks: agent.forks || 0,
    downloads: agent.downloads,
    language: agent.framework || agent.language || '',
    framework: agent.framework || '',
    license: agent.license || 'Open Source',
    repoUrl: agent.repoUrl,
    websiteUrl: agent.websiteUrl || agent.demoUrl,
    docsUrl: agent.docsUrl,
    demoUrl: agent.demoUrl,
    installation: agent.installation,
    features: agent.features,
    supportedModels: agent.supportedModels,
    logo: agent.logo,
    isOpenSource: agent.isOpenSource,
    reviews: agent.reviews,
    comments: agent.comments,
    slug: agent.slug || agent.name.toLowerCase().replace(/\s+/g, '-'),
    type: 'agent'
  };

  return (
    <RepoIntelligenceDetail
      item={repoData}
      onBack={onBack}
      onBookmark={onBookmark}
      isBookmarked={isBookmarked}
      onSelectTab={onSelectTab}
      allProjects={allProjects}
      onSelectItem={onSelectItem}
    />
  );
};
