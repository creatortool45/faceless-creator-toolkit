/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useState} from 'react';
import {Footer} from './components/Footer';
import {Header} from './components/Header';
import {HomePage} from './components/HomePage';
import {
  AboutPage,
  ContactPage,
  PrivacyPolicyPage,
  TermsOfUsePage,
} from './components/InfoPages';
import {ToolWorkspace} from './components/ToolWorkspace';
import {TOOLS_CATALOG} from './data/toolsCatalog';
import type {HandoffPayload, PageRoute, ToolId} from './types/toolkit';

const VALID_TOOL_IDS = new Set<string>(TOOLS_CATALOG.map((t) => t.id));

function parseLocation(): {route: PageRoute; toolId: ToolId} {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const hash = window.location.hash.replace(/^#/, '').trim();

  // Support old hash-based tool links
  if (hash.startsWith('tools/')) {
    const candidate = hash.slice('tools/'.length);
    if (VALID_TOOL_IDS.has(candidate)) {
      return {route: 'tools', toolId: candidate as ToolId};
    }
  }

  if (pathname.startsWith('/tools/')) {
    const candidate = pathname.slice('/tools/'.length);
    if (VALID_TOOL_IDS.has(candidate)) {
      return {route: 'tools', toolId: candidate as ToolId};
    }
  }

  if (pathname === '/about' || hash === 'about') {
    return {route: 'about', toolId: 'video-idea-generator'};
  }

  if (pathname === '/contact' || hash === 'contact') {
    return {route: 'contact', toolId: 'video-idea-generator'};
  }

  if (pathname === '/privacy' || hash === 'privacy') {
    return {route: 'privacy', toolId: 'video-idea-generator'};
  }

  if (pathname === '/terms' || hash === 'terms') {
    return {route: 'terms', toolId: 'video-idea-generator'};
  }

  if (pathname === '/tools' || hash === 'tools') {
    return {route: 'tools', toolId: 'video-idea-generator'};
  }

  return {route: 'home', toolId: 'video-idea-generator'};
}

function getPath(route: PageRoute, toolId: ToolId): string {
  if (route === 'home') return '/';
  if (route === 'tools') return `/tools/${toolId}`;
  return `/${route}`;
}

export default function App() {
  const initial = parseLocation();

  const [route, setRoute] = useState<PageRoute>(initial.route);
  const [activeTool, setActiveTool] = useState<ToolId>(initial.toolId);
  const [handoff, setHandoff] = useState<HandoffPayload | undefined>(undefined);

  useEffect(() => {
    const handleLocationChange = () => {
      const parsed = parseLocation();
      setRoute(parsed.route);

      if (parsed.route === 'tools') {
        setActiveTool(parsed.toolId);
      }

      window.scrollTo({top: 0, behavior: 'auto'});
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // Update page title and SEO metadata for the active page
  useEffect(() => {
    let pageTitle = 'Free AI Tools for Faceless YouTube Creators | Creator Toolkit';
    let pageDescription =
      'Free AI tools for faceless YouTube creators. Generate video ideas, explore niches, create titles, hooks, video outlines and descriptions with free browser-based tools.';

    if (route === 'tools') {
      const tool = TOOLS_CATALOG.find((t) => t.id === activeTool);

      if (tool) {
        pageTitle = `Free ${tool.name} | Faceless Creator Toolkit`;
        pageDescription = `${tool.summary} Try this free AI-powered tool for faceless YouTube creators with the Faceless Creator Toolkit.`;
      }
    } else if (route === 'about') {
      pageTitle = 'About | Faceless Creator Toolkit';
      pageDescription = 'Learn about Faceless Creator Toolkit and its free browser-based tools for faceless YouTube creators.';
    } else if (route === 'contact') {
      pageTitle = 'Contact | Faceless Creator Toolkit';
      pageDescription = 'Contact Faceless Creator Toolkit.';
    } else if (route === 'privacy') {
      pageTitle = 'Privacy Policy | Faceless Creator Toolkit';
      pageDescription = 'Read the privacy policy of Faceless Creator Toolkit.';
    } else if (route === 'terms') {
      pageTitle = 'Terms of Use | Faceless Creator Toolkit';
      pageDescription = 'Read the terms of use for Faceless Creator Toolkit.';
    }

    document.title = pageTitle;

    const descriptionTag = document.querySelector(
      'meta[name="description"]',
    );
    if (descriptionTag) {
      descriptionTag.setAttribute('content', pageDescription);
    }

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', pageTitle);
    }

    const ogDescription = document.querySelector(
      'meta[property="og:description"]',
    );
    if (ogDescription) {
      ogDescription.setAttribute('content', pageDescription);
    }
  }, [route, activeTool]);

  const navigateTo = (nextRoute: PageRoute) => {
    setRoute(nextRoute);

    const targetPath = getPath(nextRoute, activeTool);

    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState({}, '', targetPath);
    }

    window.scrollTo({top: 0, behavior: 'auto'});
  };

  const selectTool = (toolId: ToolId, payload?: HandoffPayload) => {
    setActiveTool(toolId);
    setHandoff(payload);
    setRoute('tools');

    const targetPath = `/tools/${toolId}`;

    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState({}, '', targetPath);
    }

    window.scrollTo({top: 0, behavior: 'auto'});
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B1F3B]">
      <Header
        activeRoute={route}
        onNavigate={navigateTo}
        onOpenWorkspace={() => selectTool(activeTool)}
      />

      <div className="flex-1">
        {route === 'home' && (
          <HomePage
            onSelectTool={(id) => selectTool(id)}
            onNavigate={navigateTo}
          />
        )}

        {route === 'tools' && (
          <ToolWorkspace
            activeTool={activeTool}
            handoff={handoff}
            onSelectTool={selectTool}
            onBackHome={() => navigateTo('home')}
          />
        )}

        {route === 'about' && (
          <AboutPage
            onNavigate={navigateTo}
            onOpenTools={() => selectTool(activeTool)}
          />
        )}

        {route === 'contact' && (
          <ContactPage
            onNavigate={navigateTo}
            onOpenTools={() => selectTool(activeTool)}
          />
        )}

        {route === 'privacy' && <PrivacyPolicyPage />}

        {route === 'terms' && <TermsOfUsePage />}
      </div>

      <Footer
        onNavigate={navigateTo}
        onSelectTool={(id) => selectTool(id)}
      />
    </div>
  );
}
