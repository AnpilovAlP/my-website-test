// Modal System
const modal = document.getElementById('serviceModal');
const roiModal = document.getElementById('roiModal');
const aaceInfoModal = document.getElementById('aaceInfoModal');
const aaceLibraryModal = document.getElementById('aaceLibraryModal');
const closeModalBtn = document.querySelectorAll('.close-modal');

window.openModal = function(modalType) {
    if (modalType === 'roi') {
        roiModal.style.display = 'flex';
        roiModal.setAttribute('aria-hidden', 'false');
        
        if (typeof gtag !== 'undefined') {
            gtag('event', 'modal_open', {
                'event_category': 'Modal',
                'event_label': 'ROI Explanation'
            });
        }
    } else if (modalType === 'aaceInfo') {
        aaceInfoModal.style.display = 'flex';
        aaceInfoModal.setAttribute('aria-hidden', 'false');
        
        if (typeof gtag !== 'undefined') {
            gtag('event', 'modal_open', {
                'event_category': 'Modal',
                'event_label': 'AACE Info'
            });
        }
    } else if (modalType === 'aaceLibrary') {
        aaceLibraryModal.style.display = 'flex';
        aaceLibraryModal.setAttribute('aria-hidden', 'false');
        
        if (typeof gtag !== 'undefined') {
            gtag('event', 'modal_open', {
                'event_category': 'Modal',
                'event_label': 'AACE Library'
            });
        }
    } else {
        const modalTitle = document.getElementById('modalTitle');
        const serviceTypeInput = document.getElementById('serviceType');
        
        const titles = {
            'audit': 'Запрос VE-Экспресс аудита',
            'full': 'Запрос VE-Полного сопровождения',
            'corporate': 'Запрос Корпоративного VE',
            'case1': 'Получить решение для трубопровода',
            'case2': 'Получить решение для химического комплекса',
            'case3': 'Получить решение для энергетики',
            'case-pharma': 'Получить решение для фармацевтики',
            'case-metallurgy': 'Получить решение для металлургии',
            'case-food': 'Получить решение для пищевой промышленности',
            'course-basic': 'Регистрация на базовый курс VE',
            'course-intensive': 'Запись на интенсив по управлению стоимостью',
            'course-certification': 'Запись на сертификационный курс',
            'course-deep': 'Заказ материалов VE',
            'course-premium': 'Оформление премиум подписки',
            'training': 'Запрос на обучение в академии VE'
        };
        
        modalTitle.textContent = titles[modalType] || 'Запрос услуги';
        if (serviceTypeInput) serviceTypeInput.value = modalType;
        modal.style.display = 'flex';
        modal.setAttribute('aria-hidden', 'false');
        
        if (typeof gtag !== 'undefined') {
            gtag('event', 'modal_open', {
                'event_category': 'Modal',
                'event_label': modalType
            });
        }
    }
};

// Функция для показа модального окна с руководством
window.showGuideModal = function() {
    alert("Полный доступ к Руководству доступен для корпоративных клиентов и участников профессиональных программ.");
    
    if (typeof gtag !== 'undefined') {
        gtag('event', 'guide_click', {
            'event_category': 'AACE',
            'event_label': 'Guide Access'
        });
    }
};

// Закрытие модальных окон
closeModalBtn.forEach(btn => {
    btn.addEventListener('click', function() {
        const parentModal = this.closest('.modal');
        parentModal.style.display = 'none';
        parentModal.setAttribute('aria-hidden', 'true');
    });
});

window.addEventListener('click', (e) => {
    const modals = [modal, roiModal, aaceInfoModal, aaceLibraryModal];
    modals.forEach(modal => {
        if (e.target === modal) {
            e.target.style.display = 'none';
            e.target.setAttribute('aria-hidden', 'true');
        }
    });
});