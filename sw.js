/* Service Worker — يخلي الموقع يشتغل أوفلاين.
   الاستراتيجية: cache-first للأصول (CSS/JS/صور)، network-first للصفحات مع رجوع للكاش.
   القائمة بتتولّد تلقائيًا من scripts/build-library.mjs — متعدّلهاش بإيدك. */
const VERSION = 'v20261208-270';
const SHELL_CACHE = 'aat-shell-' + VERSION;
const PAGE_CACHE = 'aat-pages-' + VERSION;
const ASSET_CACHE = 'aat-assets-' + VERSION;
const PRECACHE = [
 "/",
 "/index.html",
 "/tools/library/",
 "/tools/library/index.html",
 "/theme.css?v=57",
 "/studio/studio.css?v=8",
 "/tools/library/library.css?v=2f9f72bb",
 "/tools/library/lib.js?v=1",
 "/theme.js?v=52",
 "/logo-mark.svg",
 "/favicon.svg",
 "/manifest.json",
 "/privacy.html",
 "/terms.html",
 "/about.html",
 "/contact.html",
 "/tools/index.html",
 "/tools/library/text-reverse.html",
 "/tools/library/word-frequency.html",
 "/tools/library/char-frequency.html",
 "/tools/library/text-wrap.html",
 "/tools/library/remove-diacritics.html",
 "/tools/library/text-to-html-list.html",
 "/tools/library/csv-to-markdown-table.html",
 "/tools/library/censor-words.html",
 "/tools/library/text-chunks.html",
 "/tools/library/longest-line.html",
 "/tools/library/remove-punctuation.html",
 "/tools/library/arabic-numerals.html",
 "/tools/library/text-repeat.html",
 "/tools/library/justify-text.html",
 "/tools/library/sentence-splitter.html",
 "/tools/library/lines-to-json.html",
 "/tools/library/text-truncate.html",
 "/tools/library/json-merge.html",
 "/tools/library/json-keys.html",
 "/tools/library/json-to-env.html",
 "/tools/library/env-to-json.html",
 "/tools/library/csv-transpose.html",
 "/tools/library/csv-sort.html",
 "/tools/library/csv-column.html",
 "/tools/library/json-to-yaml.html",
 "/tools/library/markdown-table-to-csv.html",
 "/tools/library/password-strength.html",
 "/tools/library/color-contrast.html",
 "/tools/library/color-convert.html",
 "/tools/library/px-rem.html",
 "/tools/library/bytes-format.html",
 "/tools/library/basic-auth.html",
 "/tools/library/css-specificity.html",
 "/tools/library/box-shadow-generator.html",
 "/tools/library/gradient-generator.html",
 "/tools/library/http-headers-parse.html",
 "/tools/library/curl-to-fetch.html",
 "/tools/library/user-agent-parse.html",
 "/tools/library/uuid-validate.html",
 "/tools/library/filename-sanitize.html",
 "/tools/library/aes-gcm.html",
 "/tools/library/hmac-generate.html",
 "/tools/library/caesar-cipher.html",
 "/tools/library/vigenere-cipher.html",
 "/tools/library/credit-card-luhn.html",
 "/tools/library/hash-file.html",
 "/tools/library/csv-to-html-table.html",
 "/tools/library/text-to-csv.html",
 "/tools/library/json-array-to-object.html",
 "/tools/library/timezone-convert.html",
 "/tools/library/date-format.html",
 "/tools/library/weekday-of-date.html",
 "/tools/library/color-palette.html",
 "/tools/library/json-formatter.html",
 "/tools/library/json-validator.html",
 "/tools/library/json-to-csv.html",
 "/tools/library/csv-to-json.html",
 "/tools/library/tsv-to-csv.html",
 "/tools/library/csv-to-tsv.html",
 "/tools/library/csv-delimiter-converter.html",
 "/tools/library/csv-duplicates.html",
 "/tools/library/csv-missing.html",
 "/tools/library/csv-split-column.html",
 "/tools/library/csv-merge-columns.html",
 "/tools/library/csv-formatter.html",
 "/tools/library/statistics-calculator.html",
 "/tools/library/percentile-calculator.html",
 "/tools/library/json-viewer.html",
 "/tools/library/json-schema.html",
 "/tools/library/json-diff.html",
 "/tools/library/csv-validator.html",
 "/tools/library/csv-analyzer.html",
 "/tools/library/base64.html",
 "/tools/library/base64-decode.html",
 "/tools/library/url-encoder.html",
 "/tools/library/url-decoder.html",
 "/tools/library/url-cleaner.html",
 "/tools/library/utm-builder.html",
 "/tools/library/html-entities.html",
 "/tools/library/html-decode.html",
 "/tools/library/hex-encoder.html",
 "/tools/library/hex-decoder.html",
 "/tools/library/binary-converter.html",
 "/tools/library/ascii-converter.html",
 "/tools/library/unicode-converter.html",
 "/tools/library/base32-encoder.html",
 "/tools/library/rot13.html",
 "/tools/library/morse-code.html",
 "/tools/library/regex-escape.html",
 "/tools/library/json-minifier.html",
 "/tools/library/json-sort-keys.html",
 "/tools/library/json-flatten.html",
 "/tools/library/json-unflatten.html",
 "/tools/library/json-escape.html",
 "/tools/library/json-unescape.html",
 "/tools/library/json-to-typescript.html",
 "/tools/library/json-to-sql.html",
 "/tools/library/csv-to-sql.html",
 "/tools/library/sql-in-clause.html",
 "/tools/library/sql-formatter.html",
 "/tools/library/sql-minifier.html",
 "/tools/library/uuid-generator.html",
 "/tools/library/nanoid-generator.html",
 "/tools/library/jwt-decoder.html",
 "/tools/library/url-parser.html",
 "/tools/library/query-string-parser.html",
 "/tools/library/query-string-builder.html",
 "/tools/library/timestamp-converter.html",
 "/tools/library/hash-generator.html",
 "/tools/library/semver-calculator.html",
 "/tools/library/json-path.html",
 "/tools/library/mock-json.html",
 "/tools/library/regex-tester.html",
 "/tools/library/regex-match-extractor.html",
 "/tools/library/regex-splitter.html",
 "/tools/library/regex-library.html",
 "/tools/library/http-status.html",
 "/tools/library/mime-lookup.html",
 "/tools/library/ascii-table.html",
 "/tools/library/gitignore-generator.html",
 "/tools/library/conventional-commit.html",
 "/tools/library/git-branch-name.html",
 "/tools/library/github-url-parser.html",
 "/tools/library/chmod-calculator.html",
 "/tools/library/subnet-calculator.html",
 "/tools/library/ip-converter.html",
 "/tools/library/xml-formatter.html",
 "/tools/library/xml-validator.html",
 "/tools/library/cron-helper.html",
 "/tools/library/unicode-inspector.html",
 "/tools/library/code-point-converter.html",
 "/tools/library/diff-checker.html",
 "/tools/library/html-minifier.html",
 "/tools/library/css-minifier.html",
 "/tools/library/css-formatter.html",
 "/tools/library/html-formatter.html",
 "/tools/library/curl-generator.html",
 "/tools/library/image-compress.html",
 "/tools/library/image-resize.html",
 "/tools/library/image-convert.html",
 "/tools/library/image-rotate.html",
 "/tools/library/image-crop.html",
 "/tools/library/image-grayscale.html",
 "/tools/library/image-invert.html",
 "/tools/library/image-blur.html",
 "/tools/library/image-sepia.html",
 "/tools/library/image-watermark.html",
 "/tools/library/image-merge.html",
 "/tools/library/image-border.html",
 "/tools/library/image-thumbnail.html",
 "/tools/library/image-placeholder.html",
 "/tools/library/image-to-base64.html",
 "/tools/library/image-metadata.html",
 "/tools/library/pdf-merge.html",
 "/tools/library/pdf-info.html",
 "/tools/library/pdf-extract-pages.html",
 "/tools/library/pdf-delete-pages.html",
 "/tools/library/pdf-rotate.html",
 "/tools/library/pdf-page-numbers.html",
 "/tools/library/pdf-watermark.html",
 "/tools/library/pdf-metadata.html",
 "/tools/library/pdf-insert-blank.html",
 "/tools/library/pdf-reorder.html",
 "/tools/library/pdf-crop.html",
 "/tools/library/pdf-fit-a4.html",
 "/tools/library/pdf-header-footer.html",
 "/tools/library/pdf-validate.html",
 "/tools/library/password-generator.html",
 "/tools/library/qr-generator.html",
 "/tools/library/camel-case.html",
 "/tools/library/pascal-case.html",
 "/tools/library/snake-case.html",
 "/tools/library/kebab-case.html",
 "/tools/library/constant-case.html",
 "/tools/library/dot-case.html",
 "/tools/library/path-case.html",
 "/tools/library/lowercase.html",
 "/tools/library/uppercase.html",
 "/tools/library/title-case.html",
 "/tools/library/sentence-case.html",
 "/tools/library/slug-generator.html",
 "/tools/library/strip-html-tags.html",
 "/tools/library/extract-urls.html",
 "/tools/library/extract-emails.html",
 "/tools/library/extract-hashtags.html",
 "/tools/library/extract-mentions.html",
 "/tools/library/extract-numbers.html",
 "/tools/library/word-counter.html",
 "/tools/library/character-counter.html",
 "/tools/library/line-counter.html",
 "/tools/library/reading-time.html",
 "/tools/library/remove-duplicate-lines.html",
 "/tools/library/sort-lines.html",
 "/tools/library/reverse-lines.html",
 "/tools/library/remove-empty-lines.html",
 "/tools/library/trim-whitespace.html",
 "/tools/library/remove-extra-spaces.html",
 "/tools/library/line-numbers.html",
 "/tools/library/find-replace.html",
 "/tools/library/text-cleaner.html",
 "/tools/library/markdown-to-html.html",
 "/tools/library/markdown-preview.html",
 "/tools/library/markdown-toc.html",
 "/tools/library/markdown-link-extractor.html",
 "/tools/library/html-to-markdown.html",
 "/tools/library/text-diff.html",
 "/tools/library/shuffle-lines.html",
 "/tools/library/duplicate-word-finder.html",
 "/tools/library/repeated-phrase-finder.html",
 "/tools/library/sentence-counter.html",
 "/tools/library/paragraph-counter.html",
 "/tools/library/extract-phone-numbers.html",
 "/tools/library/smart-quotes.html",
 "/tools/library/whitespace-visualizer.html",
 "/tools/library/lorem-ipsum.html",
 "/tools/library/fancy-text-generator.html",
 "/tools/library/bold-text-generator.html",
 "/tools/library/italic-text-generator.html",
 "/tools/library/cursive-text-generator.html",
 "/tools/library/strikethrough-text.html",
 "/tools/library/upside-down-text.html",
 "/tools/library/small-caps-text.html",
 "/tools/library/bubble-text.html",
 "/tools/library/fancy-to-plain-text.html",
 "/tools/library/simple-interest.html",
 "/tools/library/rule-of-72.html",
 "/tools/library/vat-calculator.html",
 "/tools/library/unit-price.html",
 "/tools/library/weighted-average.html",
 "/tools/library/exponent-calculator.html",
 "/tools/library/logarithm-calculator.html",
 "/tools/library/modulo-calculator.html",
 "/tools/library/split-bill.html",
 "/tools/library/proportion-calculator.html",
 "/tools/library/week-number.html",
 "/tools/library/iso-8601-formatter.html",
 "/tools/library/relative-time.html",
 "/tools/library/duration-calculator.html",
 "/tools/library/working-days.html",
 "/tools/library/random-number.html",
 "/tools/library/random-color.html",
 "/tools/library/random-picker.html",
 "/tools/library/dice-roller.html",
 "/tools/library/number-to-words.html",
 "/tools/library/bmi-calculator.html",
 "/tools/library/dpi-calculator.html",
 "/tools/library/resolution-calculator.html",
 "/tools/library/fuel-cost-calculator.html",
 "/tools/library/pace-calculator.html",
 "/tools/library/number-base-converter.html",
 "/tools/library/unit-converter.html",
 "/tools/library/aspect-ratio.html",
 "/tools/library/percentage-calculator.html",
 "/tools/library/percentage-change.html",
 "/tools/library/ratio-calculator.html",
 "/tools/library/cagr-calculator.html",
 "/tools/library/loan-calculator.html",
 "/tools/library/discount-calculator.html",
 "/tools/library/tip-calculator.html",
 "/tools/library/time-calculator.html",
 "/tools/library/date-difference.html",
 "/tools/library/average-calculator.html",
 "/tools/library/prime-checker.html",
 "/tools/library/gcd-lcm.html",
 "/tools/library/factorial-calculator.html",
 "/tools/library/quadratic-solver.html",
 "/tools/library/fraction-calculator.html",
 "/tools/library/roman-numerals.html",
 "/tools/library/age-calculator.html",
 "/tools/library/add-days.html",
 "/tools/library/engines/batch3.js",
 "/tools/library/engines/batch4.js",
 "/tools/library/engines/data.js",
 "/tools/library/engines/data2.js",
 "/tools/library/engines/dev-encode.js",
 "/tools/library/engines/dev-json.js",
 "/tools/library/engines/dev-misc.js",
 "/tools/library/engines/dev2.js",
 "/tools/library/engines/image.js",
 "/tools/library/engines/pdf.js",
 "/tools/library/engines/popular.js",
 "/tools/library/engines/text-case.js",
 "/tools/library/engines/text-extra.js",
 "/tools/library/engines/text-extract.js",
 "/tools/library/engines/text-lines.js",
 "/tools/library/engines/text2.js",
 "/tools/library/engines/util2.js",
 "/tools/library/engines/utilities.js",
 "/vendor/pdf-lib.min.js",
 "/vendor/qrcode.min.js"
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      /* كل عنصر لوحده عشان لو واحد فشل ميفشّلش التنصيب كله */
      return Promise.all(PRECACHE.map(function (url) {
        return cache.add(new Request(url, { cache: 'reload' })).catch(function () { return null; });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  const keep = [SHELL_CACHE, PAGE_CACHE, ASSET_CACHE];
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return keep.indexOf(k) === -1 ? caches.delete(k) : null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function isAsset(url) {
  return /\.(css|js|mjs|png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|json|webmanifest)$/i.test(url.pathname);
}

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* الصفحات: network-first، ولو الشبكة وقعت نرجّع النسخة المحفوظة */
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') > -1) {
    event.respondWith(
      fetch(req).then(function (res) {
        const copy = res.clone();
        caches.open(PAGE_CACHE).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (hit) {
          if (hit) return hit;
          return caches.match('/tools/library/index.html').then(function (hub) {
            return hub || caches.match('/index.html');
          });
        });
      })
    );
    return;
  }

  /* الأصول: cache-first */
  if (isAsset(url)) {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(ASSET_CACHE).then(function (c) { c.put(req, copy); });
          }
          return res;
        });
      })
    );
  }
});
