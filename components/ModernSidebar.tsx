"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Folder01Icon,
  FolderOpenIcon,
  File01Icon,
  Search01Icon,
  ArrowLeft01Icon,
  Layers01Icon,
  DocumentCodeIcon,
  Cancel01Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { serviceCategories, type PortalSection, type PortalLink } from "@/data/public-portal";

interface ModernSidebarProps {
  section: PortalSection;
  selectedItem?: PortalLink;
  onSelectResource: (item: PortalLink) => void;
  onBackToOverview: () => void;
}

export function ModernSidebar({
  section,
  selectedItem,
  onSelectResource,
  onBackToOverview,
}: ModernSidebarProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (selectedItem?.category) {
      initial[selectedItem.category] = true;
    } else {
      initial["all-records"] = true;
    }
    return initial;
  });

  const toggleFolder = (slug: string) => {
    setExpandedFolders((prev) => ({ [slug]: !prev[slug] }));
  };

  const filteredLinks = section.links.filter(
    (l) =>
      l.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.tag.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Group links by category
  const hasCategories = section.slug === "services";

  return (
    <aside className="modern-21st-sidebar" aria-label="Portal Navigation Explorer">
      {/* 1. Sidebar Header & Search */}
      <div className="sidebar-top-pane">
        <div className="sidebar-brand-row">
          <div className="sidebar-icon-wrap">
            <HugeiconsIcon icon={DocumentCodeIcon} />
          </div>
          <div className="sidebar-title-wrap">
            <span className="sidebar-section-title">{section.eyebrow}</span>
            <span className="sidebar-record-count">{section.links.length} Public Records</span>
          </div>
        </div>

        {/* Quick Filter Input */}
        <div className="sidebar-search-box">
          <HugeiconsIcon icon={Search01Icon} className="search-icon-sm" />
          <input
            type="text"
            placeholder="Filter records..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="sidebar-search-input"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="search-clear-sm"
              aria-label="Clear filter"
            >
              <HugeiconsIcon icon={Cancel01Icon} />
            </button>
          )}
        </div>

        {/* Back Link Button */}
        <button
          type="button"
          onClick={onBackToOverview}
          className="sidebar-back-overview-btn"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} />
          <span>{section.slug === "services" ? "Back to service categories" : `All ${section.title}`}</span>
        </button>
      </div>

      {/* 2. Folder Tree & File Navigation */}
      <div className="sidebar-tree-container">
        {hasCategories ? (
          <div className="sidebar-folders-list">
            {serviceCategories.map((category) => {
              const files = filteredLinks.filter((l) => l.category === category.slug);
              if (!files.length && searchTerm) return null;
              if (!files.length && !searchTerm) return null;

              const isExpanded = !!expandedFolders[category.slug];

              return (
                <div key={category.slug} className="sidebar-folder-group">
                  <button
                    type="button"
                    onClick={() => toggleFolder(category.slug)}
                    className={`sidebar-folder-btn ${isExpanded ? "open" : ""}`}
                  >
                    <span className={`folder-chevron ${isExpanded ? "rotated" : ""}`}><HugeiconsIcon icon={ArrowRight01Icon}/></span>
                    <HugeiconsIcon
                      icon={isExpanded ? FolderOpenIcon : Folder01Icon}
                      className="folder-icon-main"
                    />
                    <span className="folder-name-label">{category.name}</span>
                    <span className="folder-count-badge">{files.length}</span>
                  </button>

                  {isExpanded && (
                    <div className="sidebar-files-sublist">
                      {files.map((file) => {
                        const isSelected = selectedItem?.title === file.title;
                        return (
                          <button
                            key={file.title}
                            type="button"
                            onClick={() => onSelectResource(file)}
                            className={`sidebar-file-item ${isSelected ? "selected" : ""}`}
                          >
                            <HugeiconsIcon icon={File01Icon} className="file-icon" />
                            <span className="file-title-text">{file.title}</span>
                            {file.tag && <span className="file-mini-tag">{file.tag}</span>}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="sidebar-flat-files-list">
            <div className="sidebar-list-heading">
              <span>{section.slug === "transparency" ? "Public record groups" : "All Documents"}</span>
              <small>{filteredLinks.length}</small>
            </div>
            {filteredLinks.map((file, idx) => {
              const isSelected = selectedItem?.title === file.title;
              return (
                <button
                  key={file.title}
                  type="button"
                  onClick={() => onSelectResource(file)}
                  className={`sidebar-file-item ${isSelected ? "selected" : ""}`}
                >
                  <span className="file-index-num">{String(idx + 1).padStart(2, "0")}</span>
                  <HugeiconsIcon icon={File01Icon} className="file-icon" />
                  <div className="file-details">
                    <strong className="file-title-text">{file.title}</strong>
                    {file.tag && <span className="file-mini-tag">{file.tag}</span>}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
