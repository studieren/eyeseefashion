(function ($) {
    'use strict';

    function slugifyText(value) {
        return String(value == null ? '' : value).trim().toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    $(function () {
        // 删除确认
        $(document).on('submit', 'form.js-confirm', function () {
            var message = $(this).data('confirm') || '确定要执行此操作吗？';
            return window.confirm(message);
        });

        // 名称/标题自动生成 slug：默认开启自动同步；手动改 slug 后自动关闭，可再勾选开关恢复
        $('.slug-source').each(function () {
            var $source = $(this);
            var $form = $source.closest('form');
            var $target = $form.find('.slug-target').first();
            if (!$target.length) {
                return;
            }
            var $toggle = $form.find('.slug-auto-toggle').first();
            var auto = $toggle.length
                ? $toggle.prop('checked')
                : !String($target.val() == null ? '' : $target.val()).trim();
            if ($toggle.length) {
                $toggle.prop('checked', auto);
            }

            function syncSlug() {
                $target.val(slugifyText($source.val()));
            }

            if (auto && !String($target.val() == null ? '' : $target.val()).trim() && String($source.val() == null ? '' : $source.val()).trim()) {
                syncSlug();
            }

            $source.on('input change', function () {
                if (auto) {
                    syncSlug();
                }
            });
            $source.on('compositionend', function () {
                if (auto) {
                    syncSlug();
                }
            });
            $target.on('input', function () {
                auto = false;
                if ($toggle.length) {
                    $toggle.prop('checked', false);
                }
            });
            if ($toggle.length) {
                $toggle.on('change', function () {
                    auto = $toggle.prop('checked');
                    if (auto) {
                        syncSlug();
                    }
                });
            }
        });

        // 单图选择后即时预览
        $('input[type="file"][data-preview]').on('change', function () {
            var file = this.files && this.files[0];
            var $img = $($(this).data('preview'));
            if (file && $img.length && window.URL && window.URL.createObjectURL) {
                $img.attr('src', window.URL.createObjectURL(file)).removeClass('hidden');
            }
        });

        // 主图 / 详情图顺序维护：上下移动后写入对应隐藏域
        function setupImageOrder(listSelector, inputSelector, itemSelector) {
            var $input = $(inputSelector);
            var $list = $(listSelector);
            if (!$input.length || !$list.length) {
                return;
            }
            function syncOrder() {
                var tokens = [];
                $list.find(itemSelector).each(function () {
                    tokens.push($(this).data('token'));
                });
                $input.val(tokens.join('\n'));
                $list.find(itemSelector).each(function (index) {
                    $(this).find('.image-order-number').text(index + 1);
                });
            }
            $list.on('click', '.image-move-up', function () {
                var $item = $(this).closest(itemSelector);
                var $prev = $item.prev(itemSelector);
                if ($prev.length) {
                    $item.insertBefore($prev);
                    syncOrder();
                }
            });
            $list.on('click', '.image-move-down', function () {
                var $item = $(this).closest(itemSelector);
                var $next = $item.next(itemSelector);
                if ($next.length) {
                    $item.insertAfter($next);
                    syncOrder();
                }
            });
        }

        setupImageOrder('#main-images-list', '#main-order-input', '.main-image-item');
        setupImageOrder('#detail-images-list', '#detail-order-input', '.detail-image-item');

        // 动态追加表格/卡片行（阶梯价、SKU、规格）
        function setupTemplateAdd(buttonSelector, rowsSelector, templateSelector) {
            $(buttonSelector).on('click', function () {
                var $rows = $(rowsSelector);
                var $template = $(templateSelector);
                if (!$rows.length || !$template.length) {
                    return;
                }
                var next = parseInt($rows.attr('data-next-index'), 10);
                if (isNaN(next) || next < 0) {
                    next = 0;
                }
                $rows.attr('data-next-index', next + 1);
                $rows.append($template.html().replace(/__INDEX__/g, String(next)));
            });
        }

        setupTemplateAdd('#tier-add', '#tier-rows', '#tier-row-template');
        setupTemplateAdd('#sku-add', '#sku-rows', '#sku-row-template');
        setupTemplateAdd('#spec-add', '#spec-rows', '#spec-row-template');

        // 根据定价方式显示对应价格区块
        var $pricingMode = $('#pricing-mode');
        if ($pricingMode.length) {
            var togglePricing = function () {
                var isSku = $pricingMode.val() === 'sku';
                $('#tier-block').toggleClass('hidden', isSku);
                $('#sku-block').toggleClass('hidden', !isSku);
            };
            $pricingMode.on('change', togglePricing);
            togglePricing();
        }

        // 文章正文 Quill 富文本与 HTML 源码切换
        var $body = $('#article-body');
        var $editor = $('#quill-editor');
        var $toggle = $('#quill-toggle-source');
        if ($body.length && $editor.length && window.Quill) {
            var quill = new window.Quill('#quill-editor', {
                theme: 'snow',
                modules: {
                    toolbar: [
                        [{ header: [2, 3, false] }],
                        ['bold', 'italic', 'underline'],
                        [{ list: 'ordered' }, { list: 'bullet' }],
                        ['link'],
                        ['clean']
                    ]
                }
            });
            quill.root.innerHTML = $body.val() || '';
            var sourceMode = false;
            $body.addClass('hidden');
            $editor.removeClass('hidden');
            $toggle.removeClass('hidden');

            quill.on('text-change', function () {
                if (!sourceMode) {
                    $body.val(quill.root.innerHTML);
                }
            });

            $toggle.on('click', function () {
                if (!sourceMode) {
                    $body.val(quill.root.innerHTML);
                    $editor.addClass('hidden');
                    $body.removeClass('hidden');
                    $toggle.text('返回富文本');
                    sourceMode = true;
                } else {
                    quill.root.innerHTML = $body.val() || '';
                    $body.addClass('hidden');
                    $editor.removeClass('hidden');
                    $toggle.text('切换 HTML 源码');
                    sourceMode = false;
                }
            });

            $body.closest('form').on('submit', function () {
                if (!sourceMode) {
                    $body.val(quill.root.innerHTML);
                }
            });
        }
    });
})(jQuery);
