document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const statusEl = document.getElementById('form-status');
    const btnText = submitBtn ? submitBtn.querySelector('span') : null;

    // 金属卡：鼠标移动时高光跟随（不做 3D 倾斜，避免按钮位置漂移导致点不到）
    const metalCard = document.getElementById('flip-card');
    const frontFace = metalCard ? metalCard.querySelector('.flip-front') : null;
    if (metalCard && frontFace && window.matchMedia('(pointer: fine)').matches) {
        const backFace = metalCard.querySelector('.flip-back');
        metalCard.addEventListener('mousemove', function(e) {
            const r = metalCard.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width;
            const py = (e.clientY - r.top) / r.height;
            const target = metalCard.classList.contains('flipped') ? backFace : frontFace;
            if (!target) return;
            target.style.setProperty('--mx', (px * 100) + '%');
            target.style.setProperty('--my', (py * 100) + '%');
        });
    }

    // Flip Card：联系方式 ↔ 发送消息
    const flipCard = document.getElementById('flip-card');
    const toForm = document.getElementById('to-form');
    const toInfo = document.getElementById('to-info');
    const toInfoTop = document.getElementById('to-info-top');

    // 翻面动画：只补一个临时类，动画结束时移除
    let turnTimer = null;
    function turn() {
        flipCard.classList.add('turning');
        clearTimeout(turnTimer);
        turnTimer = setTimeout(function() { flipCard.classList.remove('turning'); }, 640);
    }

    if (flipCard && toForm) toForm.addEventListener('click', function() {
        turn();
        flipCard.classList.add('flipped');
    });
    if (flipCard) {
        [toInfo, toInfoTop].forEach(function(btn) {
            if (btn) btn.addEventListener('click', function() {
                turn();
                flipCard.classList.remove('flipped');
            });
        });
    }

    if (!contactForm) return;

    function setStatus(text, color) {
        statusEl.textContent = text;
        statusEl.style.color = color;
    }

    function resetBtn() {
        submitBtn.disabled = false;
        if (btnText) btnText.textContent = '发送消息';
    }

    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        if (submitBtn.disabled) return;

        const formData = new FormData(contactForm);
        const data = {
            from_name: (formData.get('from_name') || '').trim(),
            from_email: (formData.get('from_email') || '').trim(),
            subject: (formData.get('subject') || '').trim(),
            message: (formData.get('message') || '').trim()
        };

        if (!data.from_name || !data.from_email || !data.subject || !data.message) {
            setStatus('请填写全部字段', '#c0392b');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.from_email)) {
            setStatus('邮箱格式不对', '#c0392b');
            return;
        }

        // 直接双击 HTML（file://）时 EmailJS 无法发送，提前给出明确提示
        if (location.protocol === 'file:') {
            setStatus('请通过 http://localhost:8080/contact.html 打开本站再发送，直接双击 HTML 无法发送。', '#c0392b');
            return;
        }
        if (typeof emailjs === 'undefined') {
            setStatus('邮件服务加载失败，请检查网络后刷新，或直接发邮件到 2320959224@qq.com。', '#c0392b');
            return;
        }

        submitBtn.disabled = true;
        if (btnText) btnText.textContent = '发送中...';
        setStatus('', '#706c61');

        // 20 秒超时，避免按钮一直停在“发送中”
        const timeout = new Promise(function(_, reject) {
            setTimeout(function() { reject(new Error('请求超时')); }, 20000);
        });

        Promise.race([
            emailjs.send('service_1dziesq', 'template_7364jel', {
                from_name: data.from_name,
                from_email: data.from_email,
                name: data.from_name,
                email: data.from_email,
                reply_to: data.from_email,
                subject: data.subject,
                message: data.message
            }),
            timeout
        ]).then(function() {
            setStatus('发送成功！我会尽快回复你。', '#27ae60');
            contactForm.reset();
        }).catch(function(err) {
            console.error('EmailJS 错误:', err);
            const detail = err && (err.text || err.message) ? '（' + (err.text || err.message) + '）' : '';
            setStatus('发送失败' + detail + '。也可直接发邮件到 2320959224@qq.com。', '#ffb3a7');
        }).finally(resetBtn);
    });
});
