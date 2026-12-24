import "gsap";

declare global {
  interface Award {
    title: string;
    image: string;
    alt: string;
    year?: number;
    givenBy?: string;
    line?: string;
    imageLarge?: string;
    url?: string;
  }

  interface Window {
    gsap?: typeof gsap;
    ScrollTrigger?: typeof ScrollTrigger;
    AWARDS?: Award[];
  }
}
