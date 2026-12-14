// @codekit-prepend "/vendor/hammer-2.0.8.js";

$( document ).ready(function() {

  // DOMMouseScroll included for firefox support
  var canScroll = true,
      scrollController = null;
  $(this).on('mousewheel DOMMouseScroll', function(e){

    if (!($('.outer-nav').hasClass('is-vis'))) {

      e.preventDefault();

      var delta = (e.originalEvent.wheelDelta) ? -e.originalEvent.wheelDelta : e.originalEvent.detail * 20;

      if (delta > 50 && canScroll) {
        canScroll = false;
        clearTimeout(scrollController);
        scrollController = setTimeout(function(){
          canScroll = true;
        }, 800);
        updateHelper(1);
      }
      else if (delta < -50 && canScroll) {
        canScroll = false;
        clearTimeout(scrollController);
        scrollController = setTimeout(function(){
          canScroll = true;
        }, 800);
        updateHelper(-1);
      }

    }

  });

  $('.side-nav li, .outer-nav li').click(function(){

    if (!($(this).hasClass('is-active'))) {

      var $this = $(this),
          curActive = $this.parent().find('.is-active'),
          curPos = $this.parent().children().index(curActive),
          nextPos = $this.parent().children().index($this),
          lastItem = $(this).parent().children().length - 1;

      updateNavs(nextPos);
      updateContent(curPos, nextPos, lastItem);

    }

  });

  $('.cta').click(function(){

    var curActive = $('.side-nav').find('.is-active'),
        curPos = $('.side-nav').children().index(curActive),
        lastItem = $('.side-nav').children().length - 1,
        nextPos = lastItem;

    updateNavs(lastItem);
    updateContent(curPos, nextPos, lastItem);

  });

  // swipe support for touch devices
  var targetElement = document.getElementById('viewport'),
      mc = new Hammer(targetElement);
  mc.get('swipe').set({ direction: Hammer.DIRECTION_VERTICAL });
  mc.on('swipeup swipedown', function(e) {

    updateHelper(e);

  });

  $(document).keyup(function(e){

    if (!($('.outer-nav').hasClass('is-vis'))) {
      e.preventDefault();
      updateHelper(e);
    }

  });

  // determine scroll, swipe, and arrow key direction
  function updateHelper(param) {

    var curActive = $('.side-nav').find('.is-active'),
        curPos = $('.side-nav').children().index(curActive),
        lastItem = $('.side-nav').children().length - 1,
        nextPos = 0;

    if (param.type === "swipeup" || param.keyCode === 40 || param > 0) {
      if (curPos !== lastItem) {
        nextPos = curPos + 1;
        updateNavs(nextPos);
        updateContent(curPos, nextPos, lastItem);
      }
      else {
        updateNavs(nextPos);
        updateContent(curPos, nextPos, lastItem);
      }
    }
    else if (param.type === "swipedown" || param.keyCode === 38 || param < 0){
      if (curPos !== 0){
        nextPos = curPos - 1;
        updateNavs(nextPos);
        updateContent(curPos, nextPos, lastItem);
      }
      else {
        nextPos = lastItem;
        updateNavs(nextPos);
        updateContent(curPos, nextPos, lastItem);
      }
    }

  }

  // sync side and outer navigations
  function updateNavs(nextPos) {

    $('.side-nav, .outer-nav').children().removeClass('is-active');
    $('.side-nav').children().eq(nextPos).addClass('is-active');
    $('.outer-nav').children().eq(nextPos).addClass('is-active');

  }

  // update main content area
  function updateContent(curPos, nextPos, lastItem) {

    $('.main-content').children().removeClass('section--is-active');
    $('.main-content').children().eq(nextPos).addClass('section--is-active');
    $('.main-content .section').children().removeClass('section--next section--prev');

    if (curPos === lastItem && nextPos === 0 || curPos === 0 && nextPos === lastItem) {
      $('.main-content .section').children().removeClass('section--next section--prev');
    }
    else if (curPos < nextPos) {
      $('.main-content').children().eq(curPos).children().addClass('section--next');
    }
    else {
      $('.main-content').children().eq(curPos).children().addClass('section--prev');
    }

    if (nextPos !== 0 && nextPos !== lastItem) {
      $('.header--cta').addClass('is-active');
    }
    else {
      $('.header--cta').removeClass('is-active');
    }

  }

  function outerNav() {

    $('.header--nav-toggle').click(function(){

      $('.perspective').addClass('perspective--modalview');
      setTimeout(function(){
        $('.perspective').addClass('effect-rotate-left--animate');
      }, 25);
      $('.outer-nav, .outer-nav li, .outer-nav--return').addClass('is-vis');

    });

    $('.outer-nav--return, .outer-nav li').click(function(){

      $('.perspective').removeClass('effect-rotate-left--animate');
      setTimeout(function(){
        $('.perspective').removeClass('perspective--modalview');
      }, 400);
      $('.outer-nav, .outer-nav li, .outer-nav--return').removeClass('is-vis');

    });

  }

  function workSlider() {

    var $slider = $('.work--lockup .slider'),
        $items = $slider.children('.slider--item'),
        total = $items.length,
        cur = Math.max(0, $items.index($slider.children('.slider--item-center'))),
        roles = ['slider--item-left', 'slider--item-center', 'slider--item-right'],
        lockedUntil = 0;

    function roleFor(i) {
      var off = ((i - cur) % total + total) % total;
      if (off === 0) { return 'slider--item-center'; }
      if (off === 1) { return 'slider--item-right'; }
      if (off === total - 1) { return 'slider--item-left'; }
      return '';
    }

    function setRole($el, role) {
      $el.removeClass(roles.join(' '));
      if (role) { $el.addClass(role); }
    }

    // every circle glides and resizes into its new place; the one that wraps
    // around slides out one edge and back in from the other
    function move(step) {
      var now = Date.now();
      if (now < lockedUntil || total < 2) { return; }
      lockedUntil = now + 320;

      var before = $items.map(function(){
        return roles.filter(function(r){ return $(this).hasClass(r); }, this)[0] || '';
      }).get();

      cur = ((cur + step) % total + total) % total;

      $items.each(function(i) {
        var $el = $(this),
            role = roleFor(i),
            wraps = (step > 0 && before[i] === 'slider--item-left' && role === 'slider--item-right') ||
                    (step < 0 && before[i] === 'slider--item-right' && role === 'slider--item-left');

        if (!wraps) { setRole($el, role); return; }

        var outCls = step > 0 ? 'is-out-left' : 'is-out-right',
            inCls = step > 0 ? 'is-out-right' : 'is-out-left';

        $el.addClass(outCls);
        setTimeout(function() {
          $el.addClass('no-anim').removeClass(outCls).addClass(inCls);
          setRole($el, role);
          void $el[0].offsetWidth;
          $el.removeClass('no-anim ' + inCls);
        }, 260);
      });
    }

    $('.slider--prev, .slider--next').click(function() {
      move($(this).hasClass('slider--next') ? 1 : -1);
    });

    sliderGestures();

  }

  // hold-and-slide (mouse or finger) and tap a side project to bring it to the centre
  function sliderGestures() {

    var slider = document.querySelector('.work--lockup .slider');
    if (!slider) { return; }

    var startX = 0, startY = 0, dx = 0, pointerId = null,
        dragging = false, suppressClick = false;

    function popupOpen() {
      return $('[class^="pop-up_container"]').filter(function(){
        return $(this).css('display') !== 'none';
      }).length > 0;
    }

    function go(dir) {
      $(dir === 'next' ? '.slider--next' : '.slider--prev').trigger('click');
    }

    function release() {
      slider.classList.remove('is-dragging');
      slider.style.transform = '';
      pointerId = null;
      dragging = false;
    }

    slider.addEventListener('dragstart', function(e){ e.preventDefault(); });

    slider.addEventListener('pointerdown', function(e) {
      if (e.button !== 0 || popupOpen()) { return; }
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      dx = 0;
      dragging = false;
    });

    slider.addEventListener('pointermove', function(e) {
      if (e.pointerId !== pointerId) { return; }
      dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (!dragging) {
        // only take over sideways moves; up/down still changes section
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) { return; }
        dragging = true;
        slider.classList.add('is-dragging');
        try { slider.setPointerCapture(e.pointerId); } catch (err) {}
      }
      slider.style.transform = 'translateX(' + (dx * 0.45) + 'px)';
    });

    function end(e) {
      if (e.pointerId !== pointerId) { return; }
      var wasDragging = dragging;
      release();
      if (!wasDragging) { return; }
      suppressClick = true;
      setTimeout(function(){ suppressClick = false; }, 0);
      if (dx <= -50) { go('next'); }
      else if (dx >= 50) { go('prev'); }
    }

    slider.addEventListener('pointerup', end);
    slider.addEventListener('pointercancel', end);

    // a drag shouldn't also open the video or switch items
    slider.addEventListener('click', function(e) {
      if (suppressClick) {
        e.preventDefault();
        e.stopPropagation();
        suppressClick = false;
      }
    }, true);

    $(slider).on('click', '.slider--item-left > button', function(e) {
      e.preventDefault();
      go('prev');
    });
    $(slider).on('click', '.slider--item-right > button', function(e) {
      e.preventDefault();
      go('next');
    });

  }

  function transitionLabels() {

    $('.work-request--information input').focusout(function(){

      var textVal = $(this).val();

      if (textVal === "") {
        $(this).removeClass('has-value');
      }
      else {
        $(this).addClass('has-value');
      }

      // correct mobile device window position
      window.scrollTo(0, 0);

    });

  }
  function show(buttonClass,className){
    var object = $(buttonClass).closest(".slider--item-center");
    if(object.length){
      $(className).css("display","flex");
      $(".slider--item-right").css("display","none");
      $(".slider--item-left").css("display","none");
      $(".slider--prev").css("display","none");
      $(".slider--next").css("display","none");

    }
  }
  function hide(className){
    $(className).css("display","none");
    $(".slider--item-right").css("display","");
    $(".slider--item-left").css("display","");
    $(".slider--prev").css("display","");
    $(".slider--next").css("display","");
    $("iframe").each(function() { 
      var src= $(this).attr('src');
      $(this).attr('src',src);  
    });
  }
  
  $("#show1").click(function(){
    show("#show1",".pop-up_container1");
  });
  $("#show2").click(function(){
    show("#show2",".pop-up_container2");
  });
  $("#show3").click(function(){
    show("#show3",".pop-up_container3");
  });

  $("#hide1").click(function(){
    hide(".pop-up_container1");
  });

  $("#hide2").click(function(){
    hide(".pop-up_container2");
  });

  $("#hide3").click(function(){
    hide(".pop-up_container3");
  });

  // GitHub Pages can't run PHP, so the request opens the visitor's email app
  function hireForm() {

    $('.work-request').on('submit', function(e){

      e.preventDefault();

      var $form = $(this),
          to = $form.data('mailto'),
          name = $.trim($form.find('#name').val()),
          email = $.trim($form.find('#email').val()),
          services = $form.find('input[name="inp[]"]:checked').map(function(){
            return this.value;
          }).get();

      var subject = 'Hiring request' + (name ? ' from ' + name : ''),
          body = 'Hi Ahmed,\n\n' +
                 'I would like to work with you on: ' + (services.length ? services.join(', ') : '(tell me about the project)') + '.\n\n' +
                 'Name: ' + name + '\n' +
                 (email ? 'Email: ' + email + '\n' : '');

      window.location.href = 'mailto:' + to +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

    });

  }

  outerNav();
  workSlider();
  transitionLabels();
  hireForm();

});
