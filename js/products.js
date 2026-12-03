/* 产品页公共交互：点击切换图片 / 灯箱 / 滚动揭示 */
(function () {
    /* 点击主图切换到下一张 */
    document.querySelectorAll('[data-gallery]').forEach(function (g) {
        var stage = g.querySelector('.g-stage');
        var main = g.querySelector('.g-main');
        var ct = g.querySelector('.g-caption .ct');
        var cd = g.querySelector('.g-caption .cd');
        var count = g.querySelector('.g-count');
        var slides = [];
        try { slides = JSON.parse(main.dataset.slides || '[]'); } catch (e) { slides = []; }
        if (!slides.length) return;
        var idx = 0;

        function render(i) {
            idx = (i + slides.length) % slides.length;
            main.style.opacity = 0;
            setTimeout(function () {
                main.src = slides[idx].src;
                ct.textContent = slides[idx].ct;
                cd.textContent = slides[idx].cd;
                if (count) count.textContent = ('0' + (idx + 1)).slice(-2) + ' / 0' + slides.length;
                main.style.opacity = 1;
            }, 150);
        }

        stage.addEventListener('click', function () { render(idx + 1); });
        g.querySelectorAll('.g-arrow').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                render(idx + (btn.classList.contains('prev') ? -1 : 1));
            });
        });
        if (count) count.textContent = '01 / 0' + slides.length;
    });

    /* 灯箱（海报） */
    var lb = document.getElementById('lightbox');
    if (lb) {
        var lbImg = lb.querySelector('img');
        document.querySelectorAll('.zoomable').forEach(function (img) {
            img.addEventListener('click', function () {
                lbImg.src = img.currentSrc || img.src;
                lb.classList.add('on');
                document.body.style.overflow = 'hidden';
            });
        });
        function closeLb() { lb.classList.remove('on'); document.body.style.overflow = ''; }
        lb.addEventListener('click', closeLb);
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });
    }

    /* 滚动揭示 */
    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
            if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
})();
