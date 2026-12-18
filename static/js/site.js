(function ($) {
    'use strict';

    $(function () {
        $('#mobile-menu-button').on('click', function () {
            $('#mobile-menu').slideToggle(200);
        });

        $('.gallery-thumb').on('click', function () {
            var src = $(this).data('large');
            if (!src) {
                return;
            }
            $('#gallery-main').attr('src', src);
            $('.gallery-thumb').removeClass('ring-2 ring-brand-600');
            $(this).addClass('ring-2 ring-brand-600');
        });

        $('.accordion-trigger').on('click', function () {
            var $button = $(this);
            var $panel = $button.next('.accordion-panel');
            $panel.slideToggle(200, function () {
                $button.find('span').text($panel.is(':visible') ? '−' : '+');
            });
        });

        var $carousel = $('.home-carousel');
        if ($carousel.length) {
            var $slides = $carousel.find('.carousel-slide');
            var $dots = $carousel.find('.carousel-dot');
            var current = 0;
            var timer = null;

            function showSlide(index) {
                if (!$slides.length) {
                    return;
                }
                current = (index + $slides.length) % $slides.length;
                $slides.addClass('opacity-0 pointer-events-none').removeClass('opacity-100');
                $slides.eq(current).removeClass('opacity-0 pointer-events-none').addClass('opacity-100');
                $dots.removeClass('is-active');
                $dots.eq(current).addClass('is-active');
            }

            function nextSlide() {
                showSlide(current + 1);
            }

            function startAuto() {
                if ($slides.length > 1) {
                    timer = window.setInterval(nextSlide, 5000);
                }
            }

            function stopAuto() {
                if (timer) {
                    window.clearInterval(timer);
                    timer = null;
                }
            }

            $carousel.find('.carousel-next').on('click', function () {
                stopAuto();
                nextSlide();
                startAuto();
            });

            $carousel.find('.carousel-prev').on('click', function () {
                stopAuto();
                showSlide(current - 1);
                startAuto();
            });

            $dots.on('click', function () {
                stopAuto();
                showSlide(parseInt($(this).data('index'), 10) || 0);
                startAuto();
            });

            $carousel.on('mouseenter', stopAuto).on('mouseleave', startAuto);
            showSlide(0);
            startAuto();
        }

        // 悬浮聊天与询盘表单：纯前端，最终通过 wa.me 跳转 WhatsApp
        var $chatWidget = $('#chat-widget');
        if ($chatWidget.length) {
            var waNumber = String($chatWidget.data('waNumber') == null ? '' : $chatWidget.data('waNumber')).replace(/[^0-9]/g, '');
            var waFallbackUrl = String($chatWidget.data('waUrl') == null ? '' : $chatWidget.data('waUrl'));
            var siteName = String($chatWidget.data('siteName') == null ? '' : $chatWidget.data('siteName'));
            var $chatPanel = $('#chat-panel');
            var $chatToggle = $('#chat-toggle');
            var $chatMessages = $('#chat-messages');
            var $chatInput = $('#chat-input');
            var $inquiryModal = $('#inquiry-modal');
            var $inquiryForm = $('#inquiry-form');

            function buildWhatsAppUrl(message) {
                if (!waNumber) {
                    return waFallbackUrl || 'https://wa.me/';
                }
                var text = String(message == null ? '' : message).trim();
                if (!text) {
                    text = 'Hello, I would like to know more about your products.';
                }
                return 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(text);
            }

            function openWhatsApp(message) {
                var url = buildWhatsAppUrl(message);
                var link = document.createElement('a');
                link.href = url;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                return url;
            }

            function setChatOpen(open) {
                $chatPanel.toggleClass('hidden', !open);
                $chatToggle.attr('aria-expanded', open ? 'true' : 'false');
                if (open) {
                    $chatMessages.scrollTop($chatMessages.prop('scrollHeight'));
                    $chatInput.trigger('focus');
                }
            }

            $chatToggle.on('click', function () {
                setChatOpen($chatPanel.hasClass('hidden'));
            });
            $('#chat-collapse').on('click', function () {
                setChatOpen(false);
                $chatToggle.trigger('focus');
            });

            function appendChatMessage(text, isUser) {
                var $bubble = $('<div>').addClass(
                    isUser
                        ? 'ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-brand-600 px-3.5 py-2.5 text-white'
                        : 'max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-slate-700 shadow-sm'
                );
                $bubble.text(text);
                $chatMessages.append($bubble);
                $chatMessages.scrollTop($chatMessages.prop('scrollHeight'));
                return $bubble;
            }

            function sendChatMessage() {
                var text = String($chatInput.val() == null ? '' : $chatInput.val()).trim();
                if (!text) {
                    $chatInput.trigger('focus');
                    return;
                }
                appendChatMessage(text, true);
                $chatInput.val('');
                var url = openWhatsApp(text);
                var $note = $('<div>').addClass('max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-slate-700 shadow-sm');
                $note.append(document.createTextNode('Opening WhatsApp... '));
                $('<a>')
                    .attr({ href: url, target: '_blank', rel: 'noopener noreferrer' })
                    .addClass('font-semibold text-brand-600 underline hover:text-brand-700')
                    .text('Open WhatsApp')
                    .appendTo($note);
                $chatMessages.append($note);
                $chatMessages.scrollTop($chatMessages.prop('scrollHeight'));
            }

            $('#chat-send').on('click', sendChatMessage);
            $chatInput.on('keydown', function (event) {
                if (event.key === 'Enter') {
                    event.preventDefault();
                    sendChatMessage();
                }
            });
            $('.chat-quick-reply').on('click', function () {
                $chatInput.val(String($(this).data('message') == null ? '' : $(this).data('message')));
                $chatInput.trigger('focus');
            });

            function setInquiryOpen(open) {
                $inquiryModal.toggleClass('hidden', !open);
                if (open) {
                    $('#inquiry-name').trigger('focus');
                }
            }

            $('#inquiry-open').on('click', function () {
                setChatOpen(false);
                setInquiryOpen(true);
            });
            $('#inquiry-close, #inquiry-cancel').on('click', function () {
                setInquiryOpen(false);
                $('#inquiry-open').trigger('focus');
            });
            $('#inquiry-backdrop').on('click', function () {
                setInquiryOpen(false);
            });
            $(document).on('keydown', function (event) {
                if (event.key !== 'Escape') {
                    return;
                }
                if (!$inquiryModal.hasClass('hidden')) {
                    setInquiryOpen(false);
                } else if (!$chatPanel.hasClass('hidden')) {
                    setChatOpen(false);
                }
            });

            $inquiryForm.on('submit', function (event) {
                event.preventDefault();
                if (this.checkValidity && !this.checkValidity()) {
                    if (this.reportValidity) {
                        this.reportValidity();
                    }
                    return;
                }
                function fieldValue(name) {
                    var value = $inquiryForm.find('[name="' + name + '"]').val();
                    return String(value == null ? '' : value).trim();
                }
                var lines = [
                    'Hello' + (siteName ? ' ' + siteName : '') + ',',
                    'I have an inquiry from your website.'
                ];
                var fields = [
                    ['Name', fieldValue('name')],
                    ['Email', fieldValue('email')],
                    ['Company', fieldValue('company')],
                    ['Country', fieldValue('country')],
                    ['Product / Item', fieldValue('product')],
                    ['Quantity', fieldValue('quantity')],
                    ['Message', fieldValue('message')]
                ];
                fields.forEach(function (pair) {
                    if (pair[1]) {
                        lines.push(pair[0] + ': ' + pair[1]);
                    }
                });
                if (/^https?:/i.test(window.location.href || '')) {
                    lines.push('Page: ' + window.location.href);
                }
                openWhatsApp(lines.join('\n'));
                setInquiryOpen(false);
            });
        }
    });
})(jQuery);
