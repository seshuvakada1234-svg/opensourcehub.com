import React from 'react';
import { ProjectItem } from '../types';
import { RepoIntelligenceDetail, RepoDetailData } from './RepoIntelligenceDetail';

interface ProjectDetailProps {
  project: ProjectItem;
  onBack: () => void;
  onBookmark: (id: string) => void;
  isBookmarked: boolean;
  onSelectTab: (tab: string, param?: string) => void;
  allProjects?: ProjectItem[];
  onSelectProject?: (slug: string) => void;
}

export const ProjectDetailPage: React.FC<ProjectDetailProps> = ({
  project,
  onBack,
  onBookmark,
  isBookmarked,
  onSelectTab,
  allProjects = [],
  onSelectProject
}) => {
  const repoData: RepoDetailData = {
    id: project.id,
    name: project.name,
    company: project.company,
    companyId: project.companyId,
    description: project.description,
    fullDescription: project.fullDescription,
    category: project.category || 'AI Infrastructure',
    tags: project.tags || [],
    stars: project.stars || 0,
    forks: project.forks || 0,
    downloads: project.downloads,
    language: project.language || '',
    framework: project.language || '',
    license: project.license || 'Open Source',
    repoUrl: project.repoUrl,
    websiteUrl: project.websiteUrl || project.demoUrl,
    docsUrl: project.docsUrl,
    demoUrl: project.demoUrl,
    installation: project.installation,
    features: project.features,
    supportedModels: (project as any).supportedModels,
    logo: project.logo,
    isOpenSource: project.isOpenSource,
    reviews: (project as any).reviews,
    comments: (project as any).comments,
    slug: project.slug || project.name.toLowerCase().replace(/\s+/g, '-'),
    type: 'project'
  };

  return (
    <RepoIntelligenceDetail
      item={repoData}
      onBack={onBack}
      onBookmark={onBookmark}
      isBookmarked={isBookmarked}
      onSelectTab={onSelectTab}
      allProjects={allProjects}
      onSelectItem={(item) => {
        if (onSelectProject) {
          onSelectProject(item.slug || item.id);
        }
      }}
    />
  );
};
