document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.querySelector('.navbar');
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            navLinks.classList.toggle('open');
            const icon = mobileToggle.querySelector('i');
            if (navLinks.classList.contains('open')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });

        // Close mobile drawer when link is clicked
        navLinks.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('open');
                const icon = mobileToggle.querySelector('i');
                if (icon) {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            });
        });
    }

    const cursorFollower = document.querySelector('.cursor-follower');
    if (cursorFollower && !window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
        let cursorTicking = false;
        let cursorX = 0, cursorY = 0;
        document.addEventListener('mousemove', (e) => {
            cursorX = e.clientX;
            cursorY = e.clientY;
            if (!cursorTicking) {
                requestAnimationFrame(() => {
                    cursorFollower.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
                    cursorTicking = false;
                });
                cursorTicking = true;
            }
        }, { passive: true });
    }

    if (typeof VanillaTilt !== 'undefined') {
        const tiltCards = Array.from(document.querySelectorAll('.glass-card, .profile-card-3d, .project-card, .paper-card'))
            .filter((el) => !el.classList.contains('game-pick-card')
                && !el.classList.contains('game-stage')
                && !el.classList.contains('terminal-card')
                && !el.closest('#recreation'));
        VanillaTilt.init(tiltCards, {
            max: 3,
            speed: 600,
            glare: false,
            scale: 1.0
        });
    }

    // Hero Stats Counter Animation
    const counterElements = document.querySelectorAll('.counter-num');
    const heroCounters = document.querySelector('.hero-counters');

    function startAllCounters() {
        counterElements.forEach(counter => {
            if (counter.dataset.animated === 'true') return;
            counter.dataset.animated = 'true';

            const rawTarget = counter.getAttribute('data-target') || counter.textContent.trim();
            const targetNum = parseInt(rawTarget.replace(/[^0-9]/g, ''), 10) || 0;
            const suffix = counter.getAttribute('data-suffix') || (rawTarget.includes('+') ? '+' : '');
            const prefix = counter.getAttribute('data-prefix') || '';

            const duration = 1600;
            const startTime = performance.now();

            function updateCounter(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                // Ease out cubic
                const easeOut = 1 - Math.pow(1 - progress, 3);
                const currentVal = Math.round(easeOut * targetNum);

                counter.textContent = `${prefix}${currentVal}${suffix}`;

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = `${prefix}${targetNum}${suffix}`;
                }
            }

            requestAnimationFrame(updateCounter);
        });
    }

    if (heroCounters && 'IntersectionObserver' in window) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    startAllCounters();
                    counterObserver.disconnect();
                }
            });
        }, { threshold: 0.15, rootMargin: '50px 0px' });
        counterObserver.observe(heroCounters);
    } else if (counterElements.length) {
        startAllCounters();
    }

    const terminalInput = document.getElementById('terminal-input');
    const terminalBody = document.querySelector('.terminal-body');
    const terminalCard = document.querySelector('.terminal-card');
    const cmds = document.querySelectorAll('.cmd-pill');

    const terminalResponses = {
        'help': 'Available commands: whoami, skills, research, experience, contact, social, clear',
        'whoami': 'MD ZIHADUL ISLAM. CS Undergrad @ BRAC University (2022-2026). AI & Web Developer. IEEE Published Researcher.',
        'skills': '- Tech: Python (AI, Automation), Web Dev, Arduino, Deep Learning.\n- Soft: Leadership, Problem Solving.',
        'research': '1. Gen Z Fashion Trends [IEEE 2025] -> https://ieeexplore.ieee.org/document/11376430\n2. Contextual Uniqueness Assessment [IEEE 2023] -> https://ieeexplore.ieee.org/document/10441521',
        'experience': '1. Web Dev & Admin @ Venture IT -> https://ventureit.tech/\n2. Biology Instructor @ MS Academy -> https://msacademy-bd.com/home\n3. Asst. Director of Event Management @ Robotics Club',
        'contact': 'Email: mdzihadulisl4m@gmail.com\nPhone: +880 1518 740165\nLinkedIn: https://www.linkedin.com/in/mdzihadulislam/\nGitHub: https://github.com/UllasZIU2',
        'social': 'LinkedIn: https://www.linkedin.com/in/mdzihadulislam/\nGitHub: https://github.com/UllasZIU2'
    };

    let autoTypingActive = true;
    let autoTypingTimer = null;

    function scrollTerminal() {
        if (terminalBody) terminalBody.scrollTop = terminalBody.scrollHeight;
    }

    function stopAutoTyping() {
        autoTypingActive = false;
        if (autoTypingTimer) {
            clearTimeout(autoTypingTimer);
            autoTypingTimer = null;
        }
        const typingCursor = terminalBody && terminalBody.querySelector('.terminal-cursor');
        if (typingCursor) typingCursor.remove();
    }

    function processCommand(cmd, fromUser = true) {
        if (!terminalBody) return;
        if (fromUser) stopAutoTyping();

        cmd = cmd.toLowerCase().trim();
        const prompt = `<div class="terminal-input-row" style="margin-top:0.5rem;"><span class="terminal-prompt">root@zihadul:~$</span> <span>${cmd}</span></div>`;

        let response = '';
        if (cmd === 'clear') {
            terminalBody.innerHTML = '';
            appendInputRow(fromUser);
            return;
        } else if (terminalResponses[cmd]) {
            response = `<div style="color:#10b981; margin-top:0.5rem; white-space:pre-wrap;">${terminalResponses[cmd]}</div>`;
        } else if (cmd !== '') {
            response = `<div style="color:#ef4444; margin-top:0.5rem;">[!] bash: ${cmd}: command not found. Type 'help'.</div>`;
        }

        const currentInputRow = terminalBody.querySelector('.terminal-input-row:last-child');
        if (currentInputRow) {
            currentInputRow.innerHTML = `<span class="terminal-prompt">root@zihadul:~$</span> <span>${cmd}</span>`;
            terminalBody.insertAdjacentHTML('beforeend', response);
        } else {
            terminalBody.insertAdjacentHTML('beforeend', prompt + response);
        }

        appendInputRow(fromUser);
        scrollTerminal();
    }

    function appendInputRow(focusOnAttach = false) {
        if (!terminalBody) return;
        terminalBody.querySelectorAll('.terminal-input').forEach(inp => {
            const parent = inp.closest('.terminal-input-row');
            if (parent) parent.remove();
        });

        const row = document.createElement('div');
        row.className = 'terminal-input-row';
        row.innerHTML = `<span class="terminal-prompt">root@zihadul:~$</span> <input type="text" class="terminal-input" id="terminal-input-dynamic" autocomplete="off">`;
        terminalBody.appendChild(row);

        const newInput = document.getElementById('terminal-input-dynamic');
        if (newInput) {
            if (focusOnAttach) {
                newInput.focus({ preventScroll: true });
            }
            newInput.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') processCommand(this.value, true);
            });
            newInput.addEventListener('input', () => stopAutoTyping());
        }
    }

    if (terminalInput) {
        terminalInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') processCommand(this.value, true);
        });
        terminalInput.addEventListener('input', () => stopAutoTyping());
    }

    cmds.forEach(cmdBtn => {
        cmdBtn.addEventListener('click', () => {
            processCommand(cmdBtn.getAttribute('data-cmd'), true);
        });
    });

    function typeText(element, text, speed = 28) {
        return new Promise(resolve => {
            let i = 0;
            element.textContent = '';
            const cursor = document.createElement('span');
            cursor.className = 'terminal-cursor';
            element.appendChild(cursor);

            function tick() {
                if (!autoTypingActive) {
                    cursor.remove();
                    resolve(false);
                    return;
                }
                if (i < text.length) {
                    cursor.insertAdjacentText('beforebegin', text.charAt(i));
                    i += 1;
                    scrollTerminal();
                    autoTypingTimer = setTimeout(tick, speed);
                } else {
                    cursor.remove();
                    resolve(true);
                }
            }
            tick();
        });
    }

    function wait(ms) {
        return new Promise(resolve => {
            autoTypingTimer = setTimeout(() => resolve(autoTypingActive), ms);
        });
    }

    async function runKaliAutoDemo() {
        if (!terminalBody || !autoTypingActive) return;

        const demoSequence = [
            {
                cmd: 'uname -a',
                output: 'Linux kali 6.6.15-amd64 #1 SMP PREEMPT_DYNAMIC Kali x86_64 GNU/Linux',
                color: '#94a3b8'
            },
            {
                cmd: 'whoami',
                output: 'root',
                color: '#10b981'
            },
            {
                cmd: 'cat /etc/os-release | head -n 3',
                output: 'PRETTY_NAME="Kali GNU/Linux Rolling"\nNAME="Kali GNU/Linux"\nID=kali',
                color: '#38bdf8'
            },
            {
                cmd: 'nmap -sn 192.168.1.0/24',
                output: 'Starting Nmap 7.94 ( https://nmap.org )\nNmap scan report for gateway (192.168.1.1)\nHost is up (0.0021s latency).\nNmap done: 256 IP addresses (12 hosts up) scanned in 2.14 seconds',
                color: '#a3e635'
            },
            {
                cmd: 'echo "Profile online — MD ZIHADUL ISLAM"',
                output: 'Profile online — MD ZIHADUL ISLAM',
                color: '#10b981'
            }
        ];

        terminalBody.innerHTML = '<div style="color:#38bdf8;">Initializing Kali session...</div>';
        if (!(await wait(700))) return;

        terminalBody.insertAdjacentHTML('beforeend', '<div style="color:#10b981; margin-top:0.5rem;">✓ Environment ready. Starting demo...</div>');
        scrollTerminal();
        if (!(await wait(500))) return;

        for (const step of demoSequence) {
            if (!autoTypingActive) return;

            const row = document.createElement('div');
            row.className = 'terminal-input-row';
            row.style.marginTop = '0.75rem';
            row.innerHTML = '<span class="terminal-prompt">root@zihadul:~$</span> <span class="terminal-typed"></span>';
            terminalBody.appendChild(row);

            const typed = row.querySelector('.terminal-typed');
            const finished = await typeText(typed, step.cmd, 32);
            if (!finished) return;
            if (!(await wait(280))) return;

            const out = document.createElement('div');
            out.style.color = step.color;
            out.style.marginTop = '0.35rem';
            out.style.whiteSpace = 'pre-wrap';
            out.textContent = step.output;
            terminalBody.appendChild(out);
            scrollTerminal();
            if (!(await wait(900))) return;
        }

        if (!autoTypingActive) return;
        terminalBody.insertAdjacentHTML(
            'beforeend',
            '<div style="color:#64748b; margin-top:0.75rem;"># Demo complete. Type a command or use the pills below.</div>'
        );
        appendInputRow(false);
        scrollTerminal();
    }

    if (terminalCard && terminalBody) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && autoTypingActive) {
                    observer.disconnect();
                    runKaliAutoDemo();
                }
            });
        }, { threshold: 0.35 });
        observer.observe(terminalCard);
    }

    const modal = document.getElementById('media-modal');
    const modalClose = document.querySelector('.modal-close-btn');
    const modalImg = document.getElementById('modal-img');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const triggers = document.querySelectorAll('.cert-preview-img-box, .btn-outline-cyan[data-modal="true"]');

    function openModal(imgSrc, title, desc) {
        modalImg.src = imgSrc;
        modalTitle.textContent = title;
        modalDesc.innerHTML = desc;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
        setTimeout(() => { modalImg.src = ''; }, 300);
    }

    triggers.forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            openModal(trigger.getAttribute('data-img'), trigger.getAttribute('data-title'), trigger.getAttribute('data-desc'));
        });
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal && modal.classList.contains('active')) closeModal(); });

    const sections = document.querySelectorAll('section[id]');
    const navItems = document.querySelectorAll('.nav-link');
    let navScrollTicking = false;

    window.addEventListener('scroll', () => {
        if (!navScrollTicking) {
            requestAnimationFrame(() => {
                if (window.scrollY > 50) navbar.classList.add('scrolled');
                else navbar.classList.remove('scrolled');

                let current = '';
                const scrollPos = window.scrollY + 220;
                sections.forEach(section => {
                    if (scrollPos >= section.offsetTop) current = section.getAttribute('id');
                });
                navItems.forEach(li => {
                    li.classList.remove('active');
                    if (current && li.getAttribute('href') === '#' + current) li.classList.add('active');
                });
                navScrollTicking = false;
            });
            navScrollTicking = true;
        }
    }, { passive: true });
});

