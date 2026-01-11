// ===== ОПТИМИЗИРОВАННЫЙ JAVASCRIPT =====

// Динамическое обновление мета-тегов для SPA
function updateMetaTags(pageId) {
    const metaTitles = {
        'home': 'Value Engineering | Оптимизация промышленных объектов на 25-40%',
        'services': 'Услуги Value Engineering | Сокращение CAPEX/OPEX на 15-40%',
        'cases': 'Кейсы Value Engineering | Реальные примеры экономии',
        'academy': 'Академия VE | Обучение методологии функционально-стоимостного анализа',
        'tools': 'Инструменты Value Engineering | Методологическая база ФСА',
        'aace': 'База знаний AACE International | Value Engineering',
        'about': 'О компании Value Engineering | Эксперты и методология',
        'contact': 'Контакты Value Engineering | Запрос на расчет экономии'
    };
    
    const metaDescriptions = {
        'home': 'Value Engineering для промышленных объектов: сокращение CAPEX на 15-25%, OPEX на 20-40%. Методология проверенная 70+ лет.',
        'services': 'Комплексные услуги Value Engineering: VE-аудит, полное сопровождение, корпоративный VE. Экономия до 40% от затрат.',
        'cases': 'Реальные кейсы применения Value Engineering в нефтегазовой, химической, энергетической отраслях. Экономия миллионов рублей.',
        'academy': 'Обучение методологии Value Engineering: курсы, материалы, сертификация. Корпоративное обучение ФСА.',
        'tools': 'Методологические стандарты, шаблоны документов, инструменты для проведения функционально-стоимостного анализа.',
        'aace': 'Полное руководство по классификации смет, методологии оценки стоимости и Value Engineering согласно стандартам AACE International.',
        'about': 'Центр экспертизы Value Engineering: команда из 130+ экспертов, методологическая база, сертификаты, партнеры.',
        'contact': 'Свяжитесь с экспертами Value Engineering для расчета экономии на вашем проекте. Консультация бесплатно.'
    };
    
    document.title = metaTitles[pageId] || metaTitles['home'];
    
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
    }
    metaDesc.content = metaDescriptions[pageId] || metaDescriptions['home'];
    
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
    }
    canonical.href = window.location.origin + '/#' + pageId;
    
    if (typeof gtag !== 'undefined') {
        gtag('config', 'G-DEMO123', {
            'page_title': metaTitles[pageId] || metaTitles['home'],
            'page_path': '/#' + pageId
        });
    }
    
    if (typeof ym !== 'undefined') {
        ym(106168313, 'hit', '/#' + pageId);
    }
}

// SPA Navigation System
document.addEventListener('DOMContentLoaded', function() {
    // Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navMenu = document.getElementById('navMenu');
    
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            mobileMenuBtn.setAttribute('aria-expanded', navMenu.classList.contains('active'));
            mobileMenuBtn.innerHTML = navMenu.classList.contains('active') 
                ? '<i class="fas fa-times" aria-hidden="true"></i>' 
                : '<i class="fas fa-bars" aria-hidden="true"></i>';
        });
    }
    
    // Navigation System with Event Delegation
    document.addEventListener('click', function(e) {
        const navLink = e.target.closest('.nav-link');
        if (navLink) {
            e.preventDefault();
            const pageId = navLink.getAttribute('data-page');
            switchPage(pageId);
            
            if (typeof gtag !== 'undefined') {
                gtag('event', 'navigation_click', {
                    'event_category': 'Navigation',
                    'event_label': pageId
                });
            }
        }
    });
    
    // Page Switching Function
    function switchPage(pageId) {
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        const activePage = document.getElementById(`${pageId}-page`);
        if (activePage) {
            activePage.classList.add('active');
        }
        
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            link.removeAttribute('aria-current');
            if (link.getAttribute('data-page') === pageId) {
                link.classList.add('active');
                link.setAttribute('aria-current', 'page');
            }
        });
        
        if (navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            mobileMenuBtn.innerHTML = '<i class="fas fa-bars" aria-hidden="true"></i>';
            mobileMenuBtn.setAttribute('aria-expanded', 'false');
        }
        
        window.scrollTo(0, 0);
        history.pushState({page: pageId}, '', `#${pageId}`);
        updateMetaTags(pageId);
        
        if (pageId === 'aace' && typeof initAACEPage === 'function') {
            initAACEPage();
        }
    }
    
    // Handle browser back/forward buttons
    window.addEventListener('popstate', function(event) {
        const pageId = event.state ? event.state.page : 'home';
        switchPage(pageId);
    });
    
    // Initial page load
    const initialPage = window.location.hash ? window.location.hash.substring(1) : 'home';
    switchPage(initialPage);
    
    // Header scroll effect
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        header.classList.toggle('header-scrolled', window.scrollY > 100);
    });
    
    // Case Filtering
    const filterButtons = document.querySelectorAll('.filter-btn');
    const caseCards = document.querySelectorAll('.case-card');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            const filterValue = button.getAttribute('data-filter');
            
            caseCards.forEach(card => {
                if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
                    card.style.display = 'block';
                    card.style.animation = 'fadeInUp 0.5s ease';
                } else {
                    card.style.display = 'none';
                }
            });
            
            if (typeof gtag !== 'undefined') {
                gtag('event', 'case_filter', {
                    'event_category': 'Cases',
                    'event_label': filterValue
                });
            }
        });
    });
    
    // ===== ОБРАБОТКА ВСЕХ ФОРМ =====
    
    let lastSubmissionTime = 0;
    const MIN_SUBMISSION_INTERVAL = 5000;
    
    // 1. Многошаговая форма расчета (Главная)
    const calculatorForm = document.getElementById('calculatorForm');
    if (calculatorForm) {
        calculatorForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const now = Date.now();
            if (now - lastSubmissionTime < MIN_SUBMISSION_INTERVAL) {
                alert('Пожалуйста, подождите 5 секунд перед повторной отправкой.');
                return;
            }
            
            lastSubmissionTime = now;
            
            // Собираем все данные из формы
            const formData = {
                name: document.querySelector('#calculatorForm input[placeholder="Имя"]')?.value,
                company: document.querySelector('#calculatorForm input[placeholder="Компания"]')?.value,
                email: document.querySelector('#calculatorForm input[placeholder="Email"]')?.value,
                phone: document.querySelector('#calculatorForm input[placeholder="Телефон"]')?.value,
                object_type: document.querySelector('#calculatorForm select[aria-label="Тип объекта"]')?.value,
                project_stage: document.querySelector('#calculatorForm select[aria-label="Стадия проекта"]')?.value,
                budget: document.querySelector('#calculatorForm select[aria-label="Ориентировочный бюджет"]')?.value,
                area: document.querySelector('#calculatorForm input[placeholder="Площадь объекта (м²)"]')?.value,
                capex_saving: '15-22%',
                opex_saving: '25-35%'
            };
            
            // Валидация
            if (!formData.name || !formData.email || !formData.phone || !formData.object_type) {
                alert('Пожалуйста, заполните все обязательные поля.');
                return;
            }
            
            try {
                const response = await fetch('/api/calculate.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData)
                });
                
                const result = await response.json();
                
                if (result.success) {
                    alert(result.message);
                    calculatorForm.reset();
                    // Сброс шагов калькулятора
                    document.querySelectorAll('.calculator-step').forEach(step => step.style.display = 'none');
                    document.querySelector('.calculator-step[data-step="1"]').style.display = 'block';
                    document.querySelectorAll('.step').forEach(step => step.classList.remove('active'));
                    document.querySelector('.step[data-step="1"]').classList.add('active');
                    
                    if (typeof gtag !== 'undefined') {
                        gtag('event', 'form_submit_success', {
                            'event_category': 'Calculator',
                            'event_label': 'Multi-step Calculator'
                        });
                    }
                } else {
                    alert('Ошибка: ' + result.message);
                }
            } catch (error) {
                console.error('Ошибка отправки формы:', error);
                alert('Ошибка сети. Пожалуйста, попробуйте позже.');
            }
        });
    }
    
    // 2. Контактная форма (Контакты)
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const now = Date.now();
            if (now - lastSubmissionTime < MIN_SUBMISSION_INTERVAL) {
                alert('Пожалуйста, подождите 5 секунд перед повторной отправкой.');
                return;
            }
            
            lastSubmissionTime = now;
            
            // Создаем FormData для отправки файла
            const formData = new FormData(contactForm);
            
            // Валидация
            const requiredFields = contactForm.querySelectorAll('[required]');
            let valid = true;
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    valid = false;
                    field.style.borderColor = '#f44336';
                } else {
                    field.style.borderColor = '';
                }
            });
            
            if (!valid) {
                alert('Пожалуйста, заполните все обязательные поля.');
                return;
            }
            
            try {
                const response = await fetch('/api/contact.php', {
                    method: 'POST',
                    body: formData
                });
                
                const result = await response.json();
                
                if (result.success) {
                    alert(result.message);
                    contactForm.reset();
                    
                    if (typeof gtag !== 'undefined') {
                        gtag('event', 'form_submit_success', {
                            'event_category': 'Form',
                            'event_label': 'Contact Form'
                        });
                    }
                } else {
                    alert('Ошибка: ' + result.message);
                }
            } catch (error) {
                console.error('Ошибка отправки формы:', error);
                alert('Ошибка сети. Пожалуйста, попробуйте позже.');
            }
        });
    }
    
    // 3. Форма подписки на рассылку (Подвал)
    const subscribeBtn = document.getElementById('subscribe-btn');
    if (subscribeBtn) {
        subscribeBtn.addEventListener('click', async function() {
            const emailInput = document.getElementById('newsletter-email');
            const agreementCheckbox = document.getElementById('newsletter-agreement');
            const email = emailInput.value.trim();
            
            if (!agreementCheckbox.checked) {
                alert('Пожалуйста, согласитесь на обработку персональных данных.');
                return;
            }
            
            if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                alert('Пожалуйста, введите корректный email адрес.');
                return;
            }
            
            try {
                const response = await fetch('/api/subscribe.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ email: email })
                });
                
                const result = await response.json();
                
                if (result.success) {
                    alert('Спасибо за подписку! Теперь вы будете получать наши новости.');
                    emailInput.value = '';
                    agreementCheckbox.checked = false;
                    
                    if (typeof gtag !== 'undefined') {
                        gtag('event', 'newsletter_subscribe', {
                            'event_category': 'Subscription',
                            'event_label': 'Newsletter'
                        });
                    }
                } else {
                    alert('Ошибка: ' + result.message);
                }
            } catch (error) {
                console.error('Ошибка подписки:', error);
                alert('Ошибка сети. Пожалуйста, попробуйте позже.');
            }
        });
    }
    
    // 4. Обработка кнопок заказа услуг (Услуги, Академия) через модальные окна
    document.addEventListener('click', function(e) {
        if (e.target.closest('button') && e.target.closest('button').onclick && 
            e.target.closest('button').onclick.toString().includes('openModal')) {
            // Кнопки уже обрабатываются в modal.js
            return;
        }
    });
    
    // 5. Загрузка файла на вкладке Контакты
    const uploadBtn = document.getElementById('uploadBtn');
    if (uploadBtn) {
        uploadBtn.addEventListener('click', () => {
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = '.pdf,.doc,.docx,.xls,.xlsx,.dwg';
            fileInput.style.display = 'none';
            
            fileInput.addEventListener('change', async (e) => {
                if (e.target.files[0]) {
                    const file = e.target.files[0];
                    const maxSize = 20 * 1024 * 1024;
                    
                    if (file.size > maxSize) {
                        alert(`Файл "${file.name}" превышает максимальный размер 20 МБ.`);
                        return;
                    }
                    
                    // Запрашиваем данные пользователя
                    const name = prompt('Пожалуйста, введите ваше имя:');
                    const email = prompt('Пожалуйста, введите ваш email:');
                    const phone = prompt('Пожалуйста, введите ваш телефон:');
                    
                    if (!name || !email || !phone) {
                        alert('Все поля обязательны для заполнения.');
                        return;
                    }
                    
                    const formData = new FormData();
                    formData.append('file', file);
                    formData.append('name', name);
                    formData.append('email', email);
                    formData.append('phone', phone);
                    
                    try {
                        const response = await fetch('/api/upload.php', {
                            method: 'POST',
                            body: formData
                        });
                        
                        const result = await response.json();
                        
                        if (result.success) {
                            alert(`Файл "${file.name}" успешно загружен. Мы свяжемся с вами в течение 24 часов.`);
                        } else {
                            alert('Ошибка при загрузке файла: ' + result.message);
                        }
                    } catch (error) {
                        console.error('Ошибка загрузки файла:', error);
                        alert('Ошибка сети при загрузке файла.');
                    }
                }
            });
            
            document.body.appendChild(fileInput);
            fileInput.click();
            document.body.removeChild(fileInput);
        });
    }
    
    // FAQ Toggle
    window.toggleFaq = function(element) {
        const answer = element.nextElementSibling;
        const icon = element.querySelector('i');
        
        if (answer.style.display === 'block') {
            answer.style.display = 'none';
            icon.style.transform = 'rotate(0deg)';
        } else {
            answer.style.display = 'block';
            icon.style.transform = 'rotate(90deg)';
            
            if (typeof gtag !== 'undefined') {
                const question = element.textContent.trim().substring(0, 50);
                gtag('event', 'faq_open', {
                    'event_category': 'FAQ',
                    'event_label': question
                });
            }
        }
    };
    
    // Language Selector
    const languageSelector = document.getElementById('language-selector');
    if (languageSelector) {
        languageSelector.addEventListener('change', function() {
            const lang = this.value;
            localStorage.setItem('preferred_language', lang);
            
            if (lang !== 'ru') {
                alert('Международная версия находится в разработке. Пока доступна только русская версия.');
                this.value = 'ru';
            } else {
                if (typeof gtag !== 'undefined') {
                    gtag('event', 'language_change', {
                        'event_category': 'Language',
                        'event_label': lang
                    });
                }
            }
        });
        
        // Восстанавливаем выбор языка
        const savedLang = localStorage.getItem('preferred_language');
        if (savedLang) {
            languageSelector.value = savedLang;
        }
    }
    
    // Scroll Animations
    const animateOnScroll = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                animateOnScroll.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    
    document.querySelectorAll('.card, .hero-stat, .case-card, .service-card, .solution-card, .academy-course-card, .process-step, .tool-card, .testimonials-grid .card, .aace-rp-card, .business-proposal-card, .stage-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        animateOnScroll.observe(el);
    });
    
    // Accessibility: Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const modals = ['serviceModal', 'roiModal', 'aaceInfoModal', 'aaceLibraryModal'];
            modals.forEach(modalId => {
                const modal = document.getElementById(modalId);
                if (modal && modal.style.display === 'flex') {
                    modal.style.display = 'none';
                    modal.setAttribute('aria-hidden', 'true');
                }
            });
            
            const aiAgentWindow = document.getElementById('ai-agent-window');
            if (aiAgentWindow && aiAgentWindow.style.display === 'block') {
                aiAgentWindow.style.display = 'none';
            }
            const callbackForm = document.getElementById('callback-form');
            if (callbackForm && callbackForm.style.display === 'block') {
                callbackForm.style.display = 'none';
            }
        }
    });
    
    // Инициализация страницы AACE при загрузке
    if (window.location.hash === '#aace' || window.location.hash === '') {
        if (typeof initAACEPage === 'function') {
            setTimeout(initAACEPage, 100);
        }
    }
});