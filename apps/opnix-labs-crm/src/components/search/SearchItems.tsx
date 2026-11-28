'use client';

import { useNavigate } from 'react-router';
import { useTheme } from '@/components/theme-provider';
import {
  HouseIcon,
  FolderIcon,
  BookOpenIcon,
  ScrollIcon,
  SparkleIcon,
  CalendarDotsIcon,
  EnvelopeSimpleIcon,
  CopySimpleIcon,
  GithubLogoIcon,
  LinkedinLogoIcon,
  XLogoIcon,
  SunIcon,
  MoonIcon,
  DesktopIcon,
  CodeIcon,
} from '@phosphor-icons/react';
import { CommandMenuGroup, CommandMenuItem, CommandMenuSeparator } from './CommandPrimitives';

const projects: Array<{ slug: string; name: string; shortDescription: string; status?: string }> =
  [];
const blogList: Array<{ id: string; title: string; tags: string[]; link: string; date?: string }> =
  [];

export interface SearchItemsProps {
  runCommand: (action: () => void) => void;
}

export function SearchItems({ runCommand }: SearchItemsProps) {
  const navigate = useNavigate();
  const { setTheme } = useTheme();

  return (
    <>
      {/* Navigation */}
      <CommandMenuGroup heading="Navigation">
        <CommandMenuItem
          value="Home Navigation"
          onSelect={() => runCommand(() => navigate('/'))}
          icon={<HouseIcon size={16} weight="duotone" className="text-primary" />}
        >
          <span>Home</span>
        </CommandMenuItem>
        <CommandMenuItem
          value="Projects Navigation Portfolio Showcase"
          onSelect={() => runCommand(() => navigate('/projects'))}
          icon={<FolderIcon size={16} weight="duotone" className="text-primary" />}
        >
          <span>Projects</span>
        </CommandMenuItem>
        <CommandMenuItem
          value="Blogs Navigation Articles Writings"
          onSelect={() => runCommand(() => navigate('/blog'))}
          icon={<BookOpenIcon size={16} weight="duotone" className="text-primary" />}
        >
          <span>Blogs</span>
        </CommandMenuItem>
        <CommandMenuItem
          value="Resume Navigation Curriculum Vitae"
          onSelect={() => runCommand(() => navigate('/resume'))}
          icon={<ScrollIcon size={16} weight="duotone" className="text-primary" />}
        >
          <span>Resume</span>
        </CommandMenuItem>
        <CommandMenuItem
          value="Skills Navigation AI Agent"
          onSelect={() => runCommand(() => navigate('/skills'))}
          icon={<SparkleIcon size={16} weight="duotone" className="text-primary" />}
        >
          <span>AI Agent Skills</span>
        </CommandMenuItem>
        <CommandMenuItem
          value="Labs Navigation Components Registry"
          onSelect={() => runCommand(() => navigate('/labs'))}
          icon={<SparkleIcon size={16} weight="duotone" className="text-primary" />}
        >
          <span>Labs &amp; Components</span>
        </CommandMenuItem>
      </CommandMenuGroup>

      <CommandMenuSeparator />

      {/* Projects */}
      <CommandMenuGroup heading="Projects">
        {projects.map((project) => (
          <CommandMenuItem
            key={project.slug}
            value={`${project.name} ${project.shortDescription} Project`}
            onSelect={() => runCommand(() => navigate(`/projects/${project.slug}`))}
            icon={<FolderIcon size={16} weight="duotone" className="text-muted-foreground" />}
          >
            <span>{project.name}</span>
            {project.status && (
              <span className="text-[10px] uppercase font-mono text-muted-foreground tracking-wider">
                {project.status}
              </span>
            )}
          </CommandMenuItem>
        ))}
      </CommandMenuGroup>

      <CommandMenuSeparator />

      {/* Blog Posts */}
      <CommandMenuGroup heading="Blog Posts">
        {blogList.map((blog) => (
          <CommandMenuItem
            key={blog.id}
            value={`${blog.title} ${blog.tags.join(' ')} Blog`}
            onSelect={() =>
              runCommand(() => {
                window.open(blog.link, '_blank', 'noopener,noreferrer');
              })
            }
            icon={<BookOpenIcon size={16} weight="duotone" className="text-muted-foreground" />}
          >
            <span className="line-clamp-1">{blog.title}</span>
            <span className="text-[10px] text-muted-foreground shrink-0 font-mono ml-2">
              {blog.date}
            </span>
          </CommandMenuItem>
        ))}
      </CommandMenuGroup>

      <CommandMenuSeparator />

      {/* Quick Actions */}
      <CommandMenuGroup heading="Quick Actions">
        <CommandMenuItem
          value="Copy Current URL Link Page"
          onSelect={() =>
            runCommand(() => {
              if (typeof window !== 'undefined') {
                navigator.clipboard.writeText(window.location.href);
              }
            })
          }
          icon={<CopySimpleIcon size={16} weight="duotone" className="text-muted-foreground" />}
        >
          <span>Copy Page URL</span>
        </CommandMenuItem>
        <CommandMenuItem
          value="GitHub Repository Source Code Repo"
          onSelect={() =>
            runCommand(() => {
              window.open(
                'https://github.com/AshutoshDM1/Elitedev-V3',
                '_blank',
                'noopener,noreferrer',
              );
            })
          }
          icon={<CodeIcon size={16} weight="duotone" className="text-muted-foreground" />}
        >
          <span>View Source Code</span>
        </CommandMenuItem>
      </CommandMenuGroup>

      <CommandMenuSeparator />

      {/* Contact & Socials */}
      <CommandMenuGroup heading="Contact & Socials">
        <CommandMenuItem
          value="Book an Intro Call Cal.com Meeting"
          onSelect={() =>
            runCommand(() => window.open('https://cal.com/ashutosh-tiwari-dm1', '_blank'))
          }
          icon={<CalendarDotsIcon size={16} weight="duotone" className="text-primary" />}
        >
          <span>Book an Intro Call</span>
        </CommandMenuItem>
        <CommandMenuItem
          value="Send an Email Contact mailto"
          onSelect={() =>
            runCommand(() => window.open('mailto:ashutosh0tiwari@gmail.com', '_blank'))
          }
          icon={<EnvelopeSimpleIcon size={16} weight="duotone" className="text-primary" />}
        >
          <span>Send an Email</span>
        </CommandMenuItem>
        <CommandMenuItem
          value="GitHub Social Code"
          onSelect={() => runCommand(() => window.open('https://github.com/AshutoshDM1', '_blank'))}
          icon={<GithubLogoIcon size={16} weight="duotone" className="text-primary" />}
        >
          <span>GitHub</span>
        </CommandMenuItem>
        <CommandMenuItem
          value="LinkedIn Social Network"
          onSelect={() =>
            runCommand(() =>
              window.open('https://www.linkedin.com/in/ashutosh-tiwari-8931b82b8/', '_blank'),
            )
          }
          icon={<LinkedinLogoIcon size={16} weight="duotone" className="text-primary" />}
        >
          <span>LinkedIn</span>
        </CommandMenuItem>
        <CommandMenuItem
          value="Twitter X Social"
          onSelect={() => runCommand(() => window.open('https://x.com/AshutoshDM_1', '_blank'))}
          icon={<XLogoIcon size={16} weight="duotone" className="text-primary" />}
        >
          <span>Twitter / X</span>
        </CommandMenuItem>
      </CommandMenuGroup>

      <CommandMenuSeparator />

      {/* Theme Settings */}
      <CommandMenuGroup heading="Theme">
        <CommandMenuItem
          value="Light Mode Theme Appearance"
          onSelect={() => runCommand(() => setTheme('light'))}
          icon={<SunIcon size={16} weight="duotone" className="text-amber-500" />}
        >
          <span>Light Mode</span>
        </CommandMenuItem>
        <CommandMenuItem
          value="Dark Mode Theme Appearance"
          onSelect={() => runCommand(() => setTheme('dark'))}
          icon={<MoonIcon size={16} weight="duotone" className="text-blue-400" />}
        >
          <span>Dark Mode</span>
        </CommandMenuItem>
        <CommandMenuItem
          value="System Theme Appearance Auto"
          onSelect={() => runCommand(() => setTheme('system'))}
          icon={<DesktopIcon size={16} weight="duotone" className="text-muted-foreground" />}
        >
          <span>System Theme</span>
        </CommandMenuItem>
      </CommandMenuGroup>
    </>
  );
}

export default SearchItems;
