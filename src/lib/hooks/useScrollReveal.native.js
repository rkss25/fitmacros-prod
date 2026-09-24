// Native lists already own scrolling and do not use DOM scrollbar classes.
export default function useScrollReveal() {
  return { isScrolling: false, handleScroll() {}, scrollingClass: '', getScrollRevealClassName: () => '' };
}
