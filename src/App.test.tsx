/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {describe, it, expect, beforeEach, afterEach, vi} from 'vitest';
import {render, screen, fireEvent, within, waitFor, act} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

const NAV_LINKS = [
  'Home',
  'About',
  'Skills',
  'Projects',
  'Experience',
  'Education',
];

const SECTION_IDS = [
  'home',
  'about',
  'skills',
  'projects',
  'experience',
  'education',
  'contact',
];

describe('App', () => {
  it('renders the brand name and hero heading', () => {
    render(<App />);
    expect(screen.getByText('RANJITH P.')).toBeInTheDocument();
    expect(screen.getByText('Business')).toBeInTheDocument();
    expect(screen.getByText('Analyst')).toBeInTheDocument();
  });

  it('renders every navigation link in the desktop menu', () => {
    const {container} = render(<App />);
    const nav = container.querySelector('nav');
    expect(nav).not.toBeNull();
    for (const name of NAV_LINKS) {
      // Only the desktop menu is rendered while the mobile menu is closed.
      expect(within(nav as HTMLElement).getByRole('link', {name})).toBeInTheDocument();
    }
    expect(
      within(nav as HTMLElement).getByRole('link', {name: 'Hire Me'}),
    ).toHaveAttribute('href', '#contact');
  });

  it('renders all page sections with their ids', () => {
    const {container} = render(<App />);
    for (const id of SECTION_IDS) {
      expect(container.querySelector(`section#${id}`)).not.toBeNull();
    }
  });

  it('renders each skill category with its items', () => {
    render(<App />);
    expect(screen.getByText('Analytics & BI')).toBeInTheDocument();
    expect(screen.getByText('BA Skills')).toBeInTheDocument();
    expect(screen.getByText('Tools')).toBeInTheDocument();
    expect(screen.getByText('Soft Skills')).toBeInTheDocument();
    expect(screen.getByText('Requirements Elicitation')).toBeInTheDocument();
    expect(screen.getByText('Analytical Thinking')).toBeInTheDocument();
  });

  it('renders the featured projects with descriptions', () => {
    render(<App />);
    expect(screen.getByText('Coffee Shop Sales Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Toy Store KPI Report')).toBeInTheDocument();
    expect(
      screen.getByText(/Cleaned and analysed 149,116 POS transactions/),
    ).toBeInTheDocument();
  });

  it('renders the professional experience entries', () => {
    render(<App />);
    expect(screen.getByText('Technical Team Coordinator')).toBeInTheDocument();
    expect(screen.getByText('Farm Management Intern')).toBeInTheDocument();
    expect(
      screen.getByText('Entrepreneurship & Innovation Club, ISAB'),
    ).toBeInTheDocument();
  });

  it('renders the education entries with grades', () => {
    render(<App />);
    expect(
      screen.getByText('MBA – Food & Agribusiness Management'),
    ).toBeInTheDocument();
    expect(screen.getByText('B.Sc. (Hons.) Agriculture')).toBeInTheDocument();
    expect(screen.getByText('6.72 OGPA')).toBeInTheDocument();
    expect(screen.getByText('7.84 CGPA')).toBeInTheDocument();
  });

  it('renders contact links with the correct hrefs', () => {
    render(<App />);
    expect(
      screen.getByRole('link', {name: /ranjithp\.isab@gmail\.com/}),
    ).toHaveAttribute('href', 'mailto:ranjithp.isab@gmail.com');
    expect(screen.getByRole('link', {name: /\+91 99526 87257/})).toHaveAttribute(
      'href',
      'tel:+919952687257',
    );
    expect(screen.getByRole('link', {name: 'LinkedIn Profile'})).toHaveAttribute(
      'href',
      'https://linkedin.com/in/ranjith-p-0b43ab296',
    );
  });

  it('renders the footer with the current year', () => {
    render(<App />);
    const year = new Date().getFullYear();
    expect(
      screen.getByText(new RegExp(`© ${year} Ranjith P\\.`)),
    ).toBeInTheDocument();
  });

  describe('mobile navigation menu', () => {
    it('is closed initially so nav links only appear once', () => {
      render(<App />);
      expect(screen.getAllByRole('link', {name: 'Home'})).toHaveLength(1);
    });

    it('opens when the toggle is clicked and closes when a link is selected', async () => {
      const user = userEvent.setup();
      const {container} = render(<App />);
      const toggle = container.querySelector('nav button') as HTMLButtonElement;
      expect(toggle).not.toBeNull();

      await user.click(toggle);
      // Desktop + mobile menus are now both rendering the links.
      expect(screen.getAllByRole('link', {name: 'Home'})).toHaveLength(2);

      const mobileLinks = screen.getAllByRole('link', {name: 'Home'});
      await user.click(mobileLinks[mobileLinks.length - 1]);
      // AnimatePresence plays an exit animation before the mobile menu unmounts.
      await waitFor(() =>
        expect(screen.getAllByRole('link', {name: 'Home'})).toHaveLength(1),
      );
    });
  });

  describe('scroll behaviour', () => {
    afterEach(() => {
      Object.defineProperty(window, 'scrollY', {value: 0, configurable: true});
    });

    it('adds the glass style to the nav after scrolling past the threshold', () => {
      const {container} = render(<App />);
      const nav = container.querySelector('nav') as HTMLElement;
      expect(nav.className).not.toContain('glass');

      Object.defineProperty(window, 'scrollY', {value: 100, configurable: true});
      fireEvent.scroll(window);

      expect(nav.className).toContain('glass');
    });
  });

  describe('IntersectionObserver lifecycle', () => {
    let observeSpy: ReturnType<typeof vi.fn>;
    let disconnectSpy: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      observeSpy = vi.fn();
      disconnectSpy = vi.fn();
      vi.stubGlobal(
        'IntersectionObserver',
        class {
          observe = observeSpy;
          unobserve = vi.fn();
          disconnect = disconnectSpy;
          takeRecords = () => [];
        },
      );
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it('observes each section on mount and disconnects on unmount', () => {
      const {unmount} = render(<App />);
      expect(observeSpy).toHaveBeenCalledTimes(SECTION_IDS.length);
      unmount();
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });

    it('highlights the active section reported by the observer', () => {
      let capturedCallback: IntersectionObserverCallback | undefined;
      vi.stubGlobal(
        'IntersectionObserver',
        class {
          constructor(cb: IntersectionObserverCallback) {
            capturedCallback = cb;
          }
          observe = vi.fn();
          unobserve = vi.fn();
          disconnect = vi.fn();
          takeRecords = () => [];
        },
      );

      const {container} = render(<App />);
      const observerInstance = {} as IntersectionObserver;

      act(() => {
        capturedCallback?.(
          [
            {
              isIntersecting: true,
              target: {id: 'projects'} as Element,
            } as IntersectionObserverEntry,
          ],
          observerInstance,
        );
      });

      const nav = container.querySelector('nav') as HTMLElement;
      const projectsLink = within(nav).getByRole('link', {name: 'Projects'});
      expect(projectsLink.className).toContain('text-ink');
    });
  });
});
