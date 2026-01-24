// js/app.js

// Импорт Vue (если используется модульная система)
// const { createApp, ref, computed, reactive, onMounted, nextTick } = Vue;

// Создаем приложение Vue
const { createApp, ref, computed, reactive, onMounted } = Vue;

const app = createApp({
    setup() {
        // ========== СОСТОЯНИЕ ПРИЛОЖЕНИЯ ==========
        
        // Навигация и меню
        const mobileMenuOpen = ref(false);
        const activeDropdown = ref(null);
        const showScrollTop = ref(false);
        const isScrolling = ref(false);
        
        // Модальные окна
        const cartModalOpen = ref(false);
        const loginModalOpen = ref(false);
        const registerModalOpen = ref(false);
        const successModalOpen = ref(false);
        const addTutorModalOpen = ref(false);
        
        // Аутентификация
        const isLoggedIn = ref(false);
        const currentUser = reactive({
            id: null,
            name: '',
            lastName: '',
            email: '',
            phone: '',
            role: '',
            initials: ''
        });
        
        // Данные для форм
        const loginData = reactive({ 
            email: '', 
            password: '', 
            remember: false 
        });
        
        const registerData = reactive({
            name: '', 
            lastName: '', 
            email: '', 
            password: '', 
            confirmPassword: '', 
            phone: '', 
            agreeTerms: false
        });
        
        const application = reactive({
            name: '', 
            phone: '', 
            email: '', 
            subject: '', 
            level: '', 
            comment: ''
        });
        
        // Данные для нового репетитора
        const newTutor = reactive({
            name: '',
            subject: '',
            level: '',
            experience: '',
            description: '',
            price: '',
            rating: '',
            avatar: '',
            reviews: 0,
            students: 0,
            successRate: 85
        });
        
        // Ошибки валидации
        const loginErrors = reactive({});
        const registerErrors = reactive({});
        
        // Загрузка
        const loginLoading = ref(false);
        const registerLoading = ref(false);
        const applicationLoading = ref(false);
        const addTutorLoading = ref(false);
        
        // Уведомления
        const notification = reactive({
            show: false, 
            message: '', 
            type: 'success', 
            icon: 'fas fa-check-circle', 
            hiding: false, 
            timeoutId: null
        });
        
        // Корзина
        const cartItems = ref([]);
        const cartAnimation = ref(false);
        const cartUpdateAnimation = ref(false);
        const promoCode = ref('');
        
        // Каталог с AJAX
        const tutors = ref([]);
        const isLoadingTutors = ref(false);
        const currentPage = ref(1);
        const hasMoreTutors = ref(true);
        const tutorsPerPage = 6;
        const totalTutors = ref(0);
        
        // Фильтры каталога
        const filters = reactive({
            subject: 'all',
            level: 'all'
        });
        
        // FAQ
        const activeFaq = ref(null);
        
        // Данные
        const features = ref([...]); // оставьте как было
        const subjects = ref([...]); // оставьте как было
        const levels = ref([...]); // оставьте как было
        const reviews = ref([...]); // оставьте как было
        const faqs = ref([...]); // оставьте как было
        
        // Swiper слайдер
        let heroSwiper = null;
        
        // ========== COMPUTED СВОЙСТВА ==========
        
        // Проверка роли администратора
        const isAdmin = computed(() => {
            return currentUser.role === 'admin';
        });
        
        // Отфильтрованные репетиторы
        const filteredTutors = computed(() => {
            if (filters.subject === 'all' && filters.level === 'all') {
                return tutors.value;
            }
            
            return tutors.value.filter(tutor => {
                const subjectMatch = filters.subject === 'all' || tutor.subject === filters.subject;
                const levelMatch = filters.level === 'all' || tutor.level === filters.level;
                return subjectMatch && levelMatch;
            });
        });
        
        // Корзина
        const cartTotalItems = computed(() => {
            return cartItems.value.reduce((total, item) => total + item.quantity, 0);
        });
        
        const cartSubtotal = computed(() => {
            return cartItems.value.reduce((total, item) => total + (item.price * item.quantity), 0);
        });
        
        const cartDiscount = computed(() => {
            if (cartSubtotal.value > 5000) {
                return Math.floor(cartSubtotal.value * 0.1);
            }
            return 0;
        });
        
        const cartTotal = computed(() => {
            return cartSubtotal.value - cartDiscount.value;
        });
        
        // ========== МЕТОДЫ ==========
        
        // Модальное окно добавления репетитора
        const openAddTutorModal = () => {
            if (!isAdmin.value) {
                showNotification('Только администратор может добавлять репетиторов', 'error');
                return;
            }
            addTutorModalOpen.value = true;
            resetNewTutorForm();
        };
        
        const closeAddTutorModal = () => {
            addTutorModalOpen.value = false;
            resetNewTutorForm();
        };
        
        const resetNewTutorForm = () => {
            newTutor.name = '';
            newTutor.subject = '';
            newTutor.level = '';
            newTutor.experience = '';
            newTutor.description = '';
            newTutor.price = '';
            newTutor.rating = '';
            newTutor.avatar = '';
            newTutor.reviews = 0;
            newTutor.students = 0;
            newTutor.successRate = 85;
        };
        
        // Добавление нового репетитора (админ) через API
        const addTutor = async () => {
            if (!isAdmin.value) {
                showNotification('Доступ запрещен', 'error');
                return;
            }
            
            // Валидация
            if (!newTutor.name || !newTutor.subject || !newTutor.level || 
                !newTutor.experience || !newTutor.description || !newTutor.price || !newTutor.rating) {
                showNotification('Заполните все обязательные поля', 'error');
                return;
            }
            
            addTutorLoading.value = true;
            
            try {
                // Используем API для добавления репетитора
                const result = await API.addTutor(newTutor, currentUser.email);
                
                if (result.success) {
                    // Добавляем в локальный массив
                    tutors.value.unshift(result.tutor);
                    
                    showNotification(`Репетитор "${newTutor.name}" успешно добавлен!`, 'success');
                    closeAddTutorModal();
                }
                
            } catch (error) {
                console.error('Ошибка добавления репетитора:', error);
                showNotification('Ошибка добавления репетитора', 'error');
            } finally {
                addTutorLoading.value = false;
            }
        };
        
        // Удаление репетитора (админ) через API
        const confirmDeleteTutor = (tutor) => {
            if (!isAdmin.value) {
                showNotification('Доступ запрещен', 'error');
                return;
            }
            
            if (confirm(`Вы уверены, что хотите удалить репетитора "${tutor.name}"?`)) {
                deleteTutor(tutor.id);
            }
        };
        
        const deleteTutor = async (tutorId) => {
            if (!isAdmin.value) {
                showNotification('Доступ запрещен', 'error');
                return;
            }
            
            try {
                // Используем API для удаления репетитора
                const result = await API.deleteTutor(tutorId);
                
                if (result.success) {
                    // Удаляем из локального массива
                    const index = tutors.value.findIndex(t => t.id === tutorId);
                    if (index !== -1) {
                        tutors.value.splice(index, 1);
                        showNotification(`Репетитор "${result.tutor.name}" удален`, 'success');
                    }
                }
            } catch (error) {
                console.error('Ошибка удаления репетитора:', error);
                showNotification('Ошибка удаления репетитора', 'error');
            }
        };
        
        // Навигация
        const toggleMobileMenu = () => {
            mobileMenuOpen.value = !mobileMenuOpen.value;
            if (mobileMenuOpen.value) {
                activeDropdown.value = null;
            }
        };
        
        const openDropdown = (dropdown) => {
            if (window.innerWidth > 992) {
                activeDropdown.value = dropdown;
            }
        };
        
        const closeDropdown = (dropdown) => {
            if (window.innerWidth > 992 && activeDropdown.value === dropdown) {
                setTimeout(() => {
                    activeDropdown.value = null;
                }, 100);
            }
        };
        
        const toggleMobileDropdown = (dropdown) => {
            if (window.innerWidth <= 992) {
                activeDropdown.value = activeDropdown.value === dropdown ? null : dropdown;
            }
        };
        
        // Прокрутка
        const scrollToSection = (sectionId) => {
            const element = document.getElementById(sectionId);
            if (element) {
                window.scrollTo({
                    top: element.offsetTop - 80,
                    behavior: 'smooth'
                });
                closeAllModals();
                mobileMenuOpen.value = false;
                activeDropdown.value = null;
            }
        };
        
        const scrollToTop = () => {
            isScrolling.value = true;
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
            setTimeout(() => {
                isScrolling.value = false;
            }, 1000);
        };
        
        const handleScroll = () => {
            showScrollTop.value = window.pageYOffset > 300;
        };
        
        // Модальные окна
        const openCartModal = () => {
            cartModalOpen.value = true;
        };
        
        const closeCartModal = () => {
            cartModalOpen.value = false;
        };
        
        const closeCartModalAndScrollToCatalog = () => {
            closeCartModal();
            scrollToSection('catalog');
        };
        
        const openLoginModal = () => {
            loginModalOpen.value = true;
            registerModalOpen.value = false;
            successModalOpen.value = false;
            addTutorModalOpen.value = false;
        };
        
        const closeLoginModal = () => {
            loginModalOpen.value = false;
            resetLoginForm();
        };
        
        const openRegisterModal = () => {
            registerModalOpen.value = true;
            loginModalOpen.value = false;
            successModalOpen.value = false;
            addTutorModalOpen.value = false;
        };
        
        const closeRegisterModal = () => {
            registerModalOpen.value = false;
            resetRegisterForm();
        };
        
        const closeSuccessModal = () => {
            successModalOpen.value = false;
        };
        
        const closeSuccessModalAndShowLogin = () => {
            closeSuccessModal();
            openLoginModal();
        };
        
        const showForgotPassword = () => {
            closeLoginModal();
            showNotification('Функция восстановления пароля временно недоступна', 'warning');
        };
        
        const showRegister = () => {
            closeLoginModal();
            openRegisterModal();
        };
        
        const showLogin = () => {
            closeRegisterModal();
            openLoginModal();
        };
        
        const closeAllModals = () => {
            cartModalOpen.value = false;
            loginModalOpen.value = false;
            registerModalOpen.value = false;
            successModalOpen.value = false;
            addTutorModalOpen.value = false;
            activeDropdown.value = null;
        };
        
        // Уведомления
        const showNotification = (message, type = 'success') => {
            if (notification.show && !notification.hiding) {
                hideNotification();
                setTimeout(() => {
                    showNewNotification(message, type);
                }, 300);
            } else {
                showNewNotification(message, type);
            }
        };
        
        const showNewNotification = (message, type) => {
            notification.message = message;
            notification.type = type;
            notification.icon = type === 'success' ? 'fas fa-check-circle' :
                              type === 'error' ? 'fas fa-exclamation-circle' :
                              'fas fa-info-circle';
            notification.show = true;
            notification.hiding = false;
            
            if (notification.timeoutId) {
                clearTimeout(notification.timeoutId);
            }
            
            notification.timeoutId = setTimeout(() => {
                hideNotification();
            }, 5000);
        };
        
        const hideNotification = () => {
            notification.hiding = true;
            
            if (notification.timeoutId) {
                clearTimeout(notification.timeoutId);
                notification.timeoutId = null;
            }
            
            setTimeout(() => {
                notification.show = false;
                notification.hiding = false;
            }, 300);
        };
        
        const pauseNotification = () => {
            if (notification.timeoutId) {
                clearTimeout(notification.timeoutId);
            }
        };
        
        const resumeNotification = () => {
            if (notification.show && !notification.hiding) {
                notification.timeoutId = setTimeout(() => {
                    hideNotification();
                }, 5000);
            }
        };
        
        // Аутентификация
        const validateEmail = (email) => {
            const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return re.test(email);
        };
        
        const validateLogin = () => {
            loginErrors.email = '';
            loginErrors.password = '';
            
            let isValid = true;
            
            if (!loginData.email) {
                loginErrors.email = 'Введите email';
                isValid = false;
            } else if (!validateEmail(loginData.email)) {
                loginErrors.email = 'Введите корректный email';
                isValid = false;
            }
            
            if (!loginData.password) {
                loginErrors.password = 'Введите пароль';
                isValid = false;
            } else if (loginData.password.length < 6) {
                loginErrors.password = 'Пароль должен содержать минимум 6 символов';
                isValid = false;
            }
            
            return isValid;
        };
        
        const validateRegister = () => {
            registerErrors.name = '';
            registerErrors.lastName = '';
            registerErrors.email = '';
            registerErrors.password = '';
            registerErrors.confirmPassword = '';
            
            let isValid = true;
            
            if (!registerData.name) {
                registerErrors.name = 'Введите имя';
                isValid = false;
            }
            
            if (!registerData.lastName) {
                registerErrors.lastName = 'Введите фамилию';
                isValid = false;
            }
            
            if (!registerData.email) {
                registerErrors.email = 'Введите email';
                isValid = false;
            } else if (!validateEmail(registerData.email)) {
                registerErrors.email = 'Введите корректный email';
                isValid = false;
            }
            
            if (!registerData.password) {
                registerErrors.password = 'Введите пароль';
                isValid = false;
            } else if (registerData.password.length < 6) {
                registerErrors.password = 'Пароль должен содержать минимум 6 символов';
                isValid = false;
            }
            
            if (!registerData.confirmPassword) {
                registerErrors.confirmPassword = 'Подтвердите пароль';
                isValid = false;
            } else if (registerData.password !== registerData.confirmPassword) {
                registerErrors.confirmPassword = 'Пароли не совпадают';
                isValid = false;
            }
            
            if (!registerData.agreeTerms) {
                showNotification('Необходимо согласие с правилами сайта', 'warning');
                isValid = false;
            }
            
            return isValid;
        };
        
        // Функция входа с использованием API
        const login = async () => {
            if (!validateLogin()) return;
            
            loginLoading.value = true;
            
            try {
                // Используем API для загрузки пользователей
                const usersData = await API.loadUsers();
                let user = null;
                
                // Ищем пользователя
                user = usersData.users.find(u => 
                    u.email === loginData.email && 
                    u.password === loginData.password &&
                    u.isActive !== false
                );
                
                // Проверяем демо-аккаунт
                if (!user && loginData.email === 'demo@tutorly.ru' && loginData.password === 'demopass123') {
                    user = {
                        id: 2,
                        name: 'Демо',
                        lastName: 'Пользователь',
                        email: 'demo@tutorly.ru',
                        password: 'demopass123',
                        phone: '+7 (999) 123-45-67',
                        role: 'user',
                        createdAt: '2023-05-15T10:30:00.000Z',
                        isActive: true
                    };
                }
                
                if (user) {
                    // Успешный вход
                    currentUser.id = user.id;
                    currentUser.name = user.name;
                    currentUser.lastName = user.lastName;
                    currentUser.email = user.email;
                    currentUser.phone = user.phone || '';
                    currentUser.role = user.role || 'user';
                    currentUser.initials = (user.name.charAt(0) + (user.lastName || '').charAt(0)).toUpperCase();
                    isLoggedIn.value = true;
                    
                    // Сохраняем сессию через API
                    API.saveSession(currentUser);
                    
                    if (loginData.remember) {
                        localStorage.setItem('rememberMe', 'true');
                    }
                    
                    closeLoginModal();
                    
                    // Показываем приветствие
                    if (currentUser.role === 'admin') {
                        showNotification(`Добро пожаловать, администратор ${user.name}!`, 'success');
                    } else {
                        showNotification(`Добро пожаловать, ${user.name}!`, 'success');
                    }
                    
                    // Сбрасываем форму
                    loginData.email = '';
                    loginData.password = '';
                    loginData.remember = false;
                } else {
                    // Ошибка входа
                    showNotification('Неверный email или пароль', 'error');
                    loginErrors.password = 'Неверный пароль';
                }
                
            } catch (error) {
                console.error('Ошибка входа:', error);
                showNotification('Ошибка при входе. Попробуйте еще раз.', 'error');
            } finally {
                loginLoading.value = false;
            }
        };
        
        // Функция регистрации с использованием API
        const register = async () => {
            if (!validateRegister()) return;
            
            registerLoading.value = true;
            
            try {
                // Используем API для загрузки пользователей
                const usersData = await API.loadUsers();
                const allUsers = usersData.users;
                
                // Проверяем, не зарегистрирован ли уже пользователь
                const userExists = allUsers.some(user => user.email === registerData.email);
                
                if (userExists) {
                    showNotification('Пользователь с таким email уже существует', 'error');
                    registerErrors.email = 'Этот email уже используется';
                } else {
                    // Создаем нового пользователя
                    const newUserId = Date.now();
                    const newUser = {
                        id: newUserId,
                        name: registerData.name,
                        lastName: registerData.lastName,
                        email: registerData.email,
                        password: registerData.password,
                        phone: registerData.phone || '',
                        role: 'user',
                        createdAt: new Date().toISOString(),
                        isActive: true
                    };
                    
                    // Добавляем в массив
                    allUsers.push(newUser);
                    
                    // Сохраняем через API
                    const saveResult = await API.saveUsers({ users: allUsers });
                    
                    if (saveResult) {
                        // Автоматически входим после регистрации
                        currentUser.id = newUser.id;
                        currentUser.name = newUser.name;
                        currentUser.lastName = newUser.lastName;
                        currentUser.email = newUser.email;
                        currentUser.phone = newUser.phone;
                        currentUser.role = newUser.role;
                        currentUser.initials = (newUser.name.charAt(0) + (newUser.lastName || '').charAt(0)).toUpperCase();
                        isLoggedIn.value = true;
                        
                        // Сохраняем сессию через API
                        API.saveSession(currentUser);
                        
                        closeRegisterModal();
                        successModalOpen.value = true;
                        
                        showNotification('Регистрация успешно завершена! Вы автоматически вошли в систему.', 'success');
                        
                        // Сбрасываем форму
                        registerData.name = '';
                        registerData.lastName = '';
                        registerData.email = '';
                        registerData.password = '';
                        registerData.confirmPassword = '';
                        registerData.phone = '';
                        registerData.agreeTerms = false;
                    } else {
                        showNotification('Ошибка сохранения данных', 'error');
                    }
                }
                
            } catch (error) {
                console.error('Ошибка регистрации:', error);
                showNotification('Ошибка при регистрации', 'error');
            } finally {
                registerLoading.value = false;
            }
        };
        
        // Выход из системы
        const logout = () => {
            // Сохраняем роль перед очисткой для уведомления
            const wasAdmin = currentUser.role === 'admin';
            
            isLoggedIn.value = false;
            
            // Сбрасываем данные пользователя
            currentUser.id = null;
            currentUser.name = '';
            currentUser.lastName = '';
            currentUser.email = '';
            currentUser.phone = '';
            currentUser.role = '';
            currentUser.initials = '';
            
            // Очищаем сессию через API
            API.clearSession();
            
            if (wasAdmin) {
                showNotification('Вы вышли из режима администратора', 'success');
            } else {
                showNotification('Вы успешно вышли из системы', 'success');
            }
        };
        
        const socialLogin = (provider) => {
            showNotification(`Вход через ${provider} временно недоступен`, 'warning');
        };
        
        const resetLoginForm = () => {
            loginErrors.email = '';
            loginErrors.password = '';
        };
        
        const resetRegisterForm = () => {
            registerErrors.name = '';
            registerErrors.lastName = '';
            registerErrors.email = '';
            registerErrors.password = '';
            registerErrors.confirmPassword = '';
        };
        
        // Корзина
        const addToCart = (tutor) => {
            const existingItem = cartItems.value.find(item => item.id === tutor.id);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cartItems.value.push({
                    ...tutor,
                    quantity: 1,
                    addedAt: new Date().toISOString()
                });
            }
            
            cartAnimation.value = true;
            cartUpdateAnimation.value = true;
            
            setTimeout(() => {
                cartAnimation.value = false;
                cartUpdateAnimation.value = false;
            }, 500);
            
            saveCartToLocalStorage();
            showNotification(`${tutor.name} добавлен в корзину`, 'success');
        };
        
        const removeFromCart = (tutorId) => {
            const index = cartItems.value.findIndex(item => item.id === tutorId);
            if (index !== -1) {
                cartItems.value.splice(index, 1);
                saveCartToLocalStorage();
                showNotification('Товар удален из корзины', 'success');
            }
        };
        
        const increaseQuantity = (tutorId) => {
            const item = cartItems.value.find(item => item.id === tutorId);
            if (item) {
                item.quantity += 1;
                saveCartToLocalStorage();
            }
        };
        
        const decreaseQuantity = (tutorId) => {
            const item = cartItems.value.find(item => item.id === tutorId);
            if (item) {
                if (item.quantity > 1) {
                    item.quantity -= 1;
                } else {
                    removeFromCart(tutorId);
                }
                saveCartToLocalStorage();
            }
        };
        
        const clearCart = () => {
            if (cartItems.value.length > 0 && confirm('Вы уверены, что хотите очистить корзину?')) {
                cartItems.value = [];
                saveCartToLocalStorage();
                closeCartModal();
                showNotification('Корзина очищена', 'success');
            }
        };
        
        const applyPromoCode = () => {
            if (!promoCode.value.trim()) {
                showNotification('Введите промокод', 'error');
                return;
            }
            
            const validCodes = {
                'TUTORLY10': 0.1,
                'STUDENT15': 0.15,
                'FIRSTLESSON': 0.2
            };
            
            if (validCodes[promoCode.value.toUpperCase()]) {
                showNotification('Промокод применен!', 'success');
                promoCode.value = '';
            } else {
                showNotification('Недействительный промокод', 'error');
            }
        };
        
        const checkout = () => {
            if (cartItems.value.length === 0) {
                showNotification('Корзина пуста', 'error');
                return;
            }
            
            showNotification('Переход к оформлению заказа...', 'success');
            
            setTimeout(() => {
                alert(`Заказ оформлен!\n\nИтого: ${cartTotal.value} ₽\n\nСпасибо за заказ!`);
                cartItems.value = [];
                saveCartToLocalStorage();
                closeCartModal();
            }, 1000);
        };
        
        const isInCart = (tutorId) => {
            return cartItems.value.some(item => item.id === tutorId);
        };
        
        const saveCartToLocalStorage = () => {
            API.saveCart(cartItems.value);
        };
        
        const loadCartFromLocalStorage = () => {
            cartItems.value = API.loadCart();
        };
        
        // Фильтры каталога
        const setFilter = (type, value) => {
            filters[type] = value;
            mobileMenuOpen.value = false;
            activeDropdown.value = null;
            
            // AJAX загрузка с фильтрами через API
            loadFilteredTutors();
            
            // Прокрутка к каталогу если не на экране
            const catalogElement = document.getElementById('catalog');
            if (catalogElement) {
                const rect = catalogElement.getBoundingClientRect();
                if (rect.top < 0 || rect.bottom > window.innerHeight) {
                    scrollToSection('catalog');
                }
            }
        };
        
        // Загрузка репетиторов через API
        const loadTutors = async (reset = false) => {
            if (isLoadingTutors.value) return;
            
            isLoadingTutors.value = true;
            
            if (reset) {
                currentPage.value = 1;
                hasMoreTutors.value = true;
                tutors.value = [];
            }
            
            try {
                const data = await API.loadTutors(reset, currentPage.value);
                tutors.value = data.tutors;
                totalTutors.value = data.total;
                hasMoreTutors.value = data.hasMore;
                
                if (!reset) {
                    showNotification(`Загружено ${data.tutors.length} репетиторов`, 'success');
                }
                
            } catch (error) {
                console.error('Ошибка загрузки репетиторов:', error);
                showNotification('Ошибка загрузки репетиторов', 'error');
            } finally {
                isLoadingTutors.value = false;
            }
        };
        
        // Загрузка отфильтрованных репетиторов через API
        const loadFilteredTutors = async () => {
            isLoadingTutors.value = true;
            
            try {
                const data = await API.loadFilteredTutors(filters);
                tutors.value = data.tutors;
                totalTutors.value = data.total;
                
                showNotification(`Найдено ${data.tutors.length} репетиторов`, 'success');
                
            } catch (error) {
                console.error('Ошибка фильтрации:', error);
                showNotification('Ошибка фильтрации', 'error');
            } finally {
                isLoadingTutors.value = false;
            }
        };
        
        const resetFilters = async () => {
            // Сбрасываем фильтры
            filters.subject = 'all';
            filters.level = 'all';
            
            // Показываем уведомление
            showNotification('Фильтры сброшены', 'success');
            
            // Загружаем полный список репетиторов через API
            await loadTutors(true);
            
            // Прокручиваем к началу каталога для лучшего UX
            const catalogElement = document.getElementById('catalog');
            if (catalogElement) {
                window.scrollTo({
                    top: catalogElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        };
        
        const getLevelLabel = (level) => {
            const levelObj = levels.value.find(l => l.value === level);
            return levelObj ? levelObj.label : level;
        };
        
        const getSubjectLabel = (subject) => {
            const subjectObj = subjects.value.find(s => s.value === subject);
            return subjectObj ? subjectObj.label : subject;
        };
        
        // FAQ
        const toggleFaq = (index) => {
            activeFaq.value = activeFaq.value === index ? null : index;
        };
        
        // Заявка
        const submitApplication = () => {
            if (!application.name || !application.phone) {
                showNotification('Заполните обязательные поля', 'error');
                return;
            }
            
            applicationLoading.value = true;
            
            setTimeout(() => {
                showNotification('Заявка успешно отправлена! Мы свяжемся с вами в течение дня.', 'success');
                
                application.name = '';
                application.phone = '';
                application.email = '';
                application.subject = '';
                application.level = '';
                application.comment = '';
                
                applicationLoading.value = false;
            }, 1500);
        };
        
        // Функция проверки авторизации через API
        const checkAuth = async () => {
            const session = API.loadSession();
            
            if (session.isLoggedIn && session.user) {
                try {
                    // Проверяем, существует ли пользователь в объединенном хранилище
                    const usersData = await API.loadUsers();
                    const userExists = usersData.users.some(u => 
                        u.email === session.user.email && 
                        u.isActive !== false
                    );
                    
                    if (userExists) {
                        // Находим полные данные пользователя
                        const fullUser = usersData.users.find(u => u.email === session.user.email);
                        
                        currentUser.id = fullUser.id;
                        currentUser.name = fullUser.name;
                        currentUser.lastName = fullUser.lastName;
                        currentUser.email = fullUser.email;
                        currentUser.phone = fullUser.phone || '';
                        currentUser.role = fullUser.role || 'user';
                        currentUser.initials = fullUser.initials || 
                            ((fullUser.name || '').charAt(0) + (fullUser.lastName || '').charAt(0)).toUpperCase();
                        isLoggedIn.value = true;
                        
                        // Обновляем сессию через API
                        API.saveSession(currentUser);
                        
                        if (currentUser.role === 'admin') {
                            console.log('Администратор вошел в систему');
                        }
                    } else {
                        // Пользователь не найден - выходим
                        logout();
                    }
                    
                } catch (e) {
                    console.error('Ошибка при загрузке пользователя:', e);
                    logout();
                }
            }
        };
        
        const closeSuccessModalAndContinue = () => {
            closeSuccessModal();
        };
        
        // Инициализация Swiper
        const initSwiper = () => {
            heroSwiper = new Swiper('.hero-swiper', {
                loop: true,
                speed: 800,
                grabCursor: true,
                autoHeight: true,
                centeredSlides: true,
                slidesPerView: 1,
                spaceBetween: 30,
                effect: 'slide',
                
                autoplay: {
                    delay: 5000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                },
                
                pagination: {
                    el: '.swiper-pagination',
                    clickable: true,
                    dynamicBullets: true,
                    renderBullet: function (index, className) {
                        return '<span class="' + className + '"><i class="fas fa-circle"></i></span>';
                    }
                },
                
                on: {
                    init: function () {
                        console.log('Swiper инициализирован');
                    },
                    slideChange: function () {
                        console.log('Слайд изменен');
                    }
                }
            });
        };
        
        // ========== LIFECYCLE HOOKS ==========
        
        onMounted(async () => {
            // Инициализация Swiper
            initSwiper();
            
            // Проверка авторизации через API
            await checkAuth();
            
            // Загрузка корзины через API
            loadCartFromLocalStorage();
            
            // Загрузка репетиторов через API
            await loadTutors();
            
            // Обработчик скролла
            window.addEventListener('scroll', handleScroll);
            
            // Закрытие меню при клике вне его
            document.addEventListener('click', (e) => {
                if (!e.target.closest('.nav__item--has-dropdown') && window.innerWidth > 992) {
                    activeDropdown.value = null;
                }
                
                if (!e.target.closest('.burger') && !e.target.closest('.nav') && !e.target.closest('.levels-nav')) {
                    mobileMenuOpen.value = false;
                }
            });
            
            // Закрытие по Escape
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    closeAllModals();
                }
            });
        });
        
        // ========== ВОЗВРАЩАЕМЫЕ ДАННЫЕ ==========
        return {
            // Состояние
            mobileMenuOpen,
            activeDropdown,
            showScrollTop,
            isScrolling,
            cartModalOpen,
            loginModalOpen,
            registerModalOpen,
            successModalOpen,
            addTutorModalOpen,
            isLoggedIn,
            currentUser,
            loginData,
            registerData,
            application,
            newTutor,
            loginErrors,
            registerErrors,
            loginLoading,
            registerLoading,
            applicationLoading,
            addTutorLoading,
            notification,
            cartItems,
            cartAnimation,
            cartUpdateAnimation,
            promoCode,
            
            // Каталог
            tutors,
            isLoadingTutors,
            filters,
            totalTutors,
            
            // Остальное
            activeFaq,
            features,
            subjects,
            levels,
            reviews,
            faqs,
            
            // Computed
            isAdmin,
            filteredTutors,
            cartTotalItems,
            cartSubtotal,
            cartDiscount,
            cartTotal,
            
            // Методы
            toggleMobileMenu,
            openDropdown,
            closeDropdown,
            toggleMobileDropdown,
            scrollToSection,
            scrollToTop,
            openCartModal,
            closeCartModal,
            closeCartModalAndScrollToCatalog,
            openLoginModal,
            closeLoginModal,
            openRegisterModal,
            closeRegisterModal,
            closeSuccessModal,
            closeSuccessModalAndShowLogin,
            showForgotPassword,
            showRegister,
            showLogin,
            closeAllModals,
            openAddTutorModal,
            closeAddTutorModal,
            showNotification,
            hideNotification,
            pauseNotification,
            resumeNotification,
            login,
            register,
            logout,
            socialLogin,
            addToCart,
            removeFromCart,
            increaseQuantity,
            decreaseQuantity,
            clearCart,
            applyPromoCode,
            checkout,
            isInCart,
            setFilter,
            resetFilters,
            getLevelLabel,
            getSubjectLabel,
            toggleFaq,
            submitApplication,
            loadTutors,
            addTutor,
            confirmDeleteTutor,
            deleteTutor
        };
    }
});

// Экспорт приложения для использования в index.html
// app.mount('#app'); // Эта строка будет вызвана в index.html