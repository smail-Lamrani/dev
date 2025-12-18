const adjustLayoutForMobile = () => {
    const header = document.querySelector('.header');
    const nav = document.querySelector('.header__nav');
    const contentWrapper = document.querySelector('.main'); // Adjusted to target the main content wrapper

    if (header && nav && contentWrapper) {
        header.classList.add('header--mobile');
        nav.classList.add('header__nav--hidden');
        contentWrapper.classList.add('content-wrapper--mobile');
    }
};

const adjustLayoutForTablet = () => {
    const header = document.querySelector('.header');
    const nav = document.querySelector('.header__nav');
    const contentWrapper = document.querySelector('.main'); // Adjusted to target the main content wrapper

    if (header && nav && contentWrapper) {
        header.classList.remove('header--mobile');
        header.classList.add('header--tablet');
        nav.classList.remove('header__nav--hidden');
        contentWrapper.classList.remove('content-wrapper--mobile');
        contentWrapper.classList.add('content-wrapper--tablet');
    }
};

const adjustLayoutForDesktop = () => {
    const header = document.querySelector('.header');
    const nav = document.querySelector('.header__nav');
    const contentWrapper = document.querySelector('.main'); // Adjusted to target the main content wrapper

    if (header && nav && contentWrapper) {
        header.classList.remove('header--mobile', 'header--tablet');
        header.classList.add('header--desktop');
        nav.classList.remove('header__nav--hidden');
        contentWrapper.classList.remove('content-wrapper--mobile', 'content-wrapper--tablet');
        contentWrapper.classList.add('content-wrapper--desktop');
    }
};

const handleResize = () => {
    const mobileMediaQuery = window.matchMedia('(max-width: 767px)');
    const tabletMediaQuery = window.matchMedia('(min-width: 768px) and (max-width: 1023px)');
    const desktopMediaQuery = window.matchMedia('(min-width: 1024px)');

    if (mobileMediaQuery.matches) {
        adjustLayoutForMobile();
    } else if (tabletMediaQuery.matches) {
        adjustLayoutForTablet();
    } else if (desktopMediaQuery.matches) {
        adjustLayoutForDesktop();
    }
};

// Initial adjustment based on current screen size
handleResize();

// Add event listener for window resize
window.addEventListener('resize', handleResize);