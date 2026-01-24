// animations.js
$(document).ready(function() {
    // Эффект "волшебной пыли" для кнопок фильтров
    $(document).on('click', '.filter-btn', function() {
        if (!$(this).hasClass('active')) {
            // Создаем эффект искр
            for(let i = 0; i < 8; i++) {
                createSpark($(this));
            }
            
            // Анимация кнопки
            $(this).animate({
                transform: 'scale(0.9)'
            }, 100).animate({
                transform: 'scale(1.1)'
            }, 100).animate({
                transform: 'scale(1)'
            }, 100);
            
            // Изменение цвета с градиентом
            $(this).animate({
                backgroundColor: '#8bc34a',
                color: '#fff',
                boxShadow: '0 0 20px #8bc34a'
            }, 300);
        }
    });
    
    function createSpark($button) {
        const $spark = $('<div class="spark"></div>');
        const offset = $button.offset();
        const width = $button.outerWidth();
        const height = $button.outerHeight();
        
        $spark.css({
            position: 'fixed',
            width: '4px',
            height: '4px',
            background: 'radial-gradient(circle, #ffeb3b, #ff9800)',
            borderRadius: '50%',
            pointerEvents: 'none',
            zIndex: 9999,
            left: offset.left + Math.random() * width,
            top: offset.top + Math.random() * height
        });
        
        $('body').append($spark);
        
        // Анимация полета искры
        const angle = Math.random() * Math.PI * 2;
        const distance = 30 + Math.random() * 40;
        const targetX = Math.cos(angle) * distance;
        const targetY = Math.sin(angle) * distance;
        
        $spark.animate({
            left: '+=' + targetX + 'px',
            top: '+=' + targetY + 'px',
            opacity: 0,
            width: '0px',
            height: '0px'
        }, 600, function() {
            $(this).remove();
        });
    }
    
    // Добавляем CSS для всех анимаций
    $('<style>')
        .text(`
            /* Для 3D трансформаций */
            .tutor-card {
                transform-style: preserve-3d;
                perspective: 1000px;
            }
            
            /* Эффект волны */
            .wave-effect {
                position: absolute;
                z-index: 1;
            }
            
            /* Частицы и искры */
            .particle, .spark {
                filter: blur(1px);
                box-shadow: 0 0 10px currentColor;
            }
            
            /* Занавес слайдера */
            .swiper-curtain {
                overflow: hidden;
            }
            
            /* Анимация логотипа */
            @keyframes logoPulse {
                0%, 100% { 
                    filter: drop-shadow(0 0 5px rgba(139, 195, 74, 0.5));
                }
                50% { 
                    filter: drop-shadow(0 0 20px rgba(139, 195, 74, 0.8));
                }
            }
            
            .logo:hover {
                animation: logoPulse 2s infinite;
            }
            
            /* Дрожание для кнопок */
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-5px); }
                75% { transform: translateX(5px); }
            }
            
            .btn:hover {
                animation: shake 0.5s ease;
            }
            
            /* Свечение для активных элементов */
            .active {
                animation: glow 2s infinite alternate;
            }
            
            @keyframes glow {
                from {
                    box-shadow: 0 0 10px #8bc34a;
                }
                to {
                    box-shadow: 0 0 20px #ffeb3b, 0 0 30px #ff9800;
                }
            }
            
            /* Плавающая анимация для карточек */
            @keyframes float {
                0%, 100% { transform: translateY(0) rotateY(0); }
                50% { transform: translateY(-10px) rotateY(5deg); }
            }
            
            .tutor-card:hover {
                animation: float 3s ease-in-out infinite;
            }
        `)
        .appendTo('head');
});

// Безопасный код без красной обводки
$(document).ready(function() {
    // Создаем стиль для подсветки
    $('<style>')
        .text(`
            .nav__item--has-dropdown:hover > .nav__link {
                background-color: #f9cfd2 !important;
                color: #4b6f44 !important;
                box-shadow: 0 4px 12px rgba(249, 207, 210, 0.4) !important;
            }
            
            /* Явно убираем border */
            .nav__item--has-dropdown > .nav__link {
                border: none !important;
            }
        `)
        .appendTo('head');
});