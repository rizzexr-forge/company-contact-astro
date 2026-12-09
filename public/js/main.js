
const burger = document.querySelector('.header__burger');
const menu = document.querySelector('.menu');
const closeButton = document.querySelector('.menu__close');
const menuLinks = document.querySelectorAll('.menu a[href^="#"]');


function openMenu() {
    menu.classList.add('is-open');
    document.body.classList.add('menu-open');
}

function closeMenu() {
    menu.classList.remove('is-open');
    document.body.classList.remove('menu-open');
}


if (burger && menu && closeButton) {
    burger.addEventListener('click', openMenu);
    closeButton.addEventListener('click', closeMenu);


    menuLinks.forEach(function (link) {
        link.addEventListener('click', closeMenu);
    });


    window.matchMedia('(min-width: 992px)').addEventListener('change', closeMenu);
}






const sideNav = document.querySelector('.side-nav');
const sideLinks = document.querySelectorAll('.side-nav a');

function updateSideNav() {
    const middle = window.innerHeight / 2;
    let current = sideLinks[0];

    sideLinks.forEach(function (link) {
        const section = document.querySelector(link.getAttribute('href'));

        if (section.getBoundingClientRect().top <= middle) {
            current = link;
        }
    });
    const pageBottom = document.documentElement.scrollHeight - 2;

    if (window.innerHeight + window.scrollY >= pageBottom) {
        current = sideLinks[sideLinks.length - 1];
    }

    sideLinks.forEach(function (link) {
        link.classList.toggle('is-active', link === current);
    });

    const id = current.getAttribute('href');
    sideNav.classList.toggle('side-nav--light', id === '#hero' || id === '#contact');
}

if (sideNav) {
    window.addEventListener('scroll', updateSideNav);
    window.addEventListener('resize', updateSideNav);
    updateSideNav();   
}