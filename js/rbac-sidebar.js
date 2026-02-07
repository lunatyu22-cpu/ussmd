/**
 * RBAC Sidebar & Profile Manager
 * Standardizes navigation and user profile display across all modules.
 */
(function () {
    'use strict';

    // Helper for safe local storage access
    const safeStorage = {
        getItem: (key) => {
            try { return localStorage.getItem(key); } catch (e) { console.warn('Storage access failed', e); return null; }
        },
        setItem: (key, value) => {
            try { localStorage.setItem(key, value); } catch (e) { console.warn('Storage write failed', e); }
        },
        removeItem: (key) => {
            try { localStorage.removeItem(key); } catch (e) { console.warn('Storage remove failed', e); }
        }
    };

    // 1. Determine Relative Path to Dashboard
    const path = window.location.pathname;
    // Normalize path separators if needed (though browser path usually uses /)
    const isDashboardDir = path.includes('/dashboard/');
    const basePath = isDashboardDir ? '' : '../dashboard/';

    console.log('RBAC Init: isDashboardDir=', isDashboardDir, 'basePath=', basePath);

    // 2. Get User Role
    const role = safeStorage.getItem('userRole') || 'demo';
    const userName = safeStorage.getItem('userName') || 'Usuario';

    // 3. Sidebar Injection
    const sidebar = document.querySelector('#sidebar .nav.flex-column.mb-auto');
    if (sidebar) {
        // Super Admin Link
        if (role === 'superadmin') {
            if (!sidebar.innerHTML.includes('admin_panel.html')) {
                const adminItem = document.createElement('li');
                adminItem.className = 'nav-item';
                adminItem.innerHTML = `
                    <a href="${basePath}admin_panel.html" class="nav-link">
                        <i class="fa-solid fa-lock text-warning"></i>
                        <span>Panel Admin</span>
                    </a>
                `;
                if (sidebar.children.length > 0) {
                    sidebar.insertBefore(adminItem, sidebar.children[1]);
                } else {
                    sidebar.appendChild(adminItem);
                }
            }
        }

        // Technician/Demo License Link
        if (role === 'tech' || role === 'demo') {
            if (!sidebar.innerHTML.includes('license.html')) {
                const licenseItem = document.createElement('li');
                licenseItem.className = 'nav-item';
                licenseItem.innerHTML = `
                    <a href="${basePath}license.html" class="nav-link">
                        <i class="fa-solid fa-id-card text-info"></i>
                        <span>Mi Licencia</span>
                    </a>
                `;
                sidebar.appendChild(licenseItem);
            }
        }
    }

    // 4. Update Profile Display
    const profileContainer = document.querySelector('.user-profile');
    if (profileContainer) {
        if (!profileContainer.classList.contains('d-flex')) {
            profileContainer.classList.add('d-flex', 'align-items-center', 'gap-3');
        }

        const profileName = profileContainer.querySelector('.fw-bold');
        const profileRole = profileContainer.querySelector('.text-muted');

        const roleDisplayNames = {
            'superadmin': 'Super Admin',
            'tech': 'Técnico PRO',
            'demo': 'Usuario Demo'
        };
        const displayRole = roleDisplayNames[role] || 'Usuario Demo';

        if (profileName) profileName.textContent = userName;
        if (profileRole) profileRole.textContent = displayRole;

        // Avatar
        let avatar = profileContainer.querySelector('.user-avatar');
        if (!avatar) {
            avatar = document.createElement('div');
            avatar.className = 'user-avatar';
            const textDiv = profileContainer.querySelector('.text-end');
            if (textDiv) {
                textDiv.after(avatar);
            } else {
                profileContainer.appendChild(avatar);
            }
        }

        let initials = 'U';
        if (userName && userName.length >= 2) {
            initials = userName.substring(0, 2).toUpperCase();
        }
        avatar.textContent = initials;

        // Logout Button
        if (!document.getElementById('headerLogoutBtn')) {
            const logoutBtn = document.createElement('button');
            logoutBtn.id = 'headerLogoutBtn';
            logoutBtn.className = 'btn btn-outline-danger btn-sm ms-2';
            logoutBtn.innerHTML = '<i class="fa-solid fa-right-from-bracket"></i>';
            logoutBtn.title = "Cerrar Sesión";

            const handleLogout = function () {
                if (confirm('¿Cerrar sesión?')) {
                    safeStorage.removeItem('userRole');
                    safeStorage.removeItem('userName');
                    window.location.href = basePath + 'login.html';
                }
            };

            logoutBtn.onclick = handleLogout;
            profileContainer.appendChild(logoutBtn);
        }
    }

    // 5. Bind Sidebar Logout
    const sidebarLinks = document.querySelectorAll('#sidebar .nav-link.text-danger');
    sidebarLinks.forEach(link => {
        link.onclick = function (e) {
            e.preventDefault();
            if (confirm('¿Cerrar sesión?')) {
                safeStorage.removeItem('userRole');
                safeStorage.removeItem('userName');
                window.location.href = basePath + 'login.html';
            }
        };
    });

    // 6. Theme Toggle
    const savedTheme = safeStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
    }

    if (profileContainer && !document.getElementById('themeToggleBtn')) {
        const themeBtn = document.createElement('button');
        themeBtn.id = 'themeToggleBtn';
        themeBtn.className = 'btn btn-link text-muted p-0 me-3';
        themeBtn.innerHTML = savedTheme === 'light' ? '<i class="fa-solid fa-moon fs-5"></i>' : '<i class="fa-solid fa-sun fs-5"></i>';
        themeBtn.title = "Cambiar Tema";

        themeBtn.onclick = function () {
            document.body.classList.toggle('light-mode');
            const isLight = document.body.classList.contains('light-mode');
            safeStorage.setItem('theme', isLight ? 'light' : 'dark');
            themeBtn.innerHTML = isLight ? '<i class="fa-solid fa-moon fs-5"></i>' : '<i class="fa-solid fa-sun fs-5"></i>';
        };

        // Insert before profile
        profileContainer.insertBefore(themeBtn, profileContainer.firstChild);
    }
})();
