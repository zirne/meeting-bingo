/* Manual verification harness for the meeting-bingo core (ADR-0009).
   Drives src/app.js in a real browser and reports PASS/FAIL/INFO per check.
   No test framework, no dependencies beyond the ones the app itself uses.
   Answers the "Needs browser verification" list in ISSUES.md: run against a
   real origin:  python3 -m http.server  (repo root) -> /tools/verify/       */

const TEST_SEED = 'fefefefe';
const created_keys = new Set([TEST_SEED]);

function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function add_result(name, status, note) {
    $('#results').append($('<tr>', { class: status.toLowerCase() }).append(
        $('<td>').text($('#results tr').length + 1),
        $('<td>').text(name),
        $('<td>').text(status),
        $('<td>').text(note || '')
    ));
}

function ok(name, condition, note) {
    add_result(name, condition ? 'PASS' : 'FAIL', note);
}

function info(name, note) {
    add_result(name, 'INFO', note);
}

function strip_board_param() {
    if (new URLSearchParams(window.location.search).has('board')) {
        window.history.replaceState(null, '', window.location.pathname);
    }
}

function clear_test_boards() {
    Object.keys(window.localStorage)
        .filter((key) => key.startsWith('meeting-bingo:') && created_keys.has(key.split(':')[1]))
        .forEach((key) => window.localStorage.removeItem(key));
}

// Constructing an app is history-neutral (ADR-0020: replaceState only)
function construct(label, ...args) {
    const history_before = window.history.length;
    const app = new BingoApp(...args);
    created_keys.add(app.seed);
    ok(`${label}: app construction adds no history entry`,
       window.history.length === history_before,
       `history.length ${history_before} -> ${window.history.length} (growth means pushState is back)`);
    return app;
}

function cell_count() {
    return $('#bingo-container .bingo-cell').length;
}

function dismiss_dialog() {
    const dia = $('#dialog');  // jQuery UI 1.14 may have hoisted the element out of parent_element
    if (dia.length) {
        try { dia.dialog('close'); dia.dialog('destroy'); } catch (e) { /* already gone */ }
        dia.remove();
    }
    $('.ui-widget-overlay').remove();
}

function remove_confetti() {
    $('#rain').remove();
    $('.ui-widget-overlay').remove();
}

async function run_all() {
    $('#summary').text('running...');
    const disclaimer_flag_key = 'meeting-bingo:disclaimer';
    const had_flag = window.localStorage.getItem(disclaimer_flag_key) !== null;
    if (!had_flag) {
        window.localStorage.setItem(disclaimer_flag_key, 'verified-harness');  // keep test dialogs deterministic
    }

    ok('0. jQuery + jQuery UI + core loaded', !!(window.jQuery && $.ui && $.ui.dialog && typeof BingoApp === 'function'),
       `jQuery ${$ && $.fn.jquery}, jQuery UI ${$ && $.ui && $.ui.version}`);

    // 1-3: core render, toggle, persistence, URL mirror
    strip_board_param();
    clear_test_boards();
    construct('1', null, '#bingo-container', 5, true, TEST_SEED);
    ok('1. default app renders 5x5 = 25 cells', cell_count() === 25, `cells: ${cell_count()}`);

    $('#bingo-container .bingo-cell').eq(0).trigger('click');
    const board_key = 'meeting-bingo:' + TEST_SEED;
    const saved = JSON.parse(window.localStorage.getItem(board_key) || 'null');
    ok('2. toggling a cell persists checked state', !!(saved && saved.board[0].checked === true), '');
    ok('2b. save stamps last_modified', !!(saved && Number.isInteger(saved.last_modified)), '0 or fail with storage blocked is expected in private mode');
    ok('2c. toggled cell shows highlight', $('#bingo-container .bingo-cell').eq(0).hasClass('bingo-highlight'), '');
    ok('3. seed mirrored in URL as ?board=',
       new URLSearchParams(window.location.search).get('board') === TEST_SEED, '');

    // 4: win -> dialog + confetti (jQuery 4 + jQuery UI 1.14.1 compat, ISSUES q2; confetti facts, ISSUES q1)
    for (let i = 1; i < 5; i++) {
        $('#bingo-container .bingo-cell').eq(i).trigger('click');
    }
    await wait(900);  // WIN_DELAY_MS is 500
    ok('4. winning row opens the win dialog', $('#dialog').is(':visible'),
       'jQuery UI 1.14 hoists dialog wrappers to body (see ISSUES.md); checked by #dialog visibility');
    const confetti_canvas = document.getElementById('rain');
    ok('4b. win adds the #rain canvas', confetti_canvas !== null, '');
    if (confetti_canvas) {
        const canvas_style = getComputedStyle(confetti_canvas);
        const wrapper_style = getComputedStyle($('.bingo-embed-wrapper')[0]);
        ok('4c. confetti paints behind the board but above the page, and never blocks input',
           canvas_style.zIndex === '0' && canvas_style.pointerEvents === 'none' &&
           wrapper_style.position === 'relative' && wrapper_style.zIndex === '1',
           `canvas z-index ${canvas_style.zIndex}, pointer-events ${canvas_style.pointerEvents}; ` +
           `wrapper position ${wrapper_style.position}, z-index ${wrapper_style.zIndex}; ` +
           `body bg ${getComputedStyle(document.body).backgroundColor}. Eyeball: confetti should move between page bg and board.`);
    }
    // 4d/4e: leaving and re-entering the winning state tears down / replays the show (ADR-0027)
    $('#bingo-container .bingo-cell').eq(4).trigger('click');
    ok('4d. leaving the winning state removes the #rain canvas',
       document.getElementById('rain') === null, '');
    $('#bingo-container .bingo-cell').eq(4).trigger('click');
    await wait(900);
    ok('4e. re-entering the winning state celebrates again',
       document.getElementById('rain') !== null, '');
    dismiss_dialog();

    // 5: load path (storage -> board -> checked cells)
    strip_board_param();
    const app5 = construct('5', null, '#bingo-container', 5, true, TEST_SEED);
    ok('5. fresh app restores saved board with 5 checked cells',
       $('#bingo-container .bingo-cell.bingo-highlight').length === 5,
       `highlighted: ${$('#bingo-container .bingo-cell.bingo-highlight').length}`);

    // 5b/5c: won mirrors the winning state (ADR-0029): load of a still-winning
    // board celebrates again; leaving the win flips stored won to false.
    await wait(900);
    ok('5b. still-winning saved board re-celebrates on load (dialog + confetti)',
       $('#dialog').is(':visible') && document.getElementById('rain') !== null, '');
    dismiss_dialog();
    $('#bingo-container .bingo-cell').eq(0).trigger('click');
    const saved5 = JSON.parse(window.localStorage.getItem('meeting-bingo:' + TEST_SEED) || 'null');
    ok('5c. leaving the win saves won:false and tears down the canvas',
       saved5 && saved5.won === false && document.getElementById('rain') === null,
       `won: ${saved5 && saved5.won}, rain: ${document.getElementById('rain') !== null}`);
    $('#bingo-container .bingo-cell').eq(0).trigger('click');  // back to a winning board for later checks
    await wait(900);  // the replay's dialog is now open
    // 5d: one-dialog guarantee under jQuery UI hoisting (ADR-0028): replacing an
    // open dialog must leave exactly one hoisted dialog and one modal overlay.
    app5.dialogue_helper('Harness', $('<div>').text('replacement dialog'));
    await wait(400);
    ok('5d. replacing an open dialog leaves exactly one hoisted dialog and one overlay',
       $('.ui-dialog').length === 1 && $('.ui-widget-overlay').length === 1 && $('#dialog').length === 1,
       `dialogs: ${$('.ui-dialog').length}, overlays: ${$('.ui-widget-overlay').length}, #dialog: ${$('#dialog').length}`);
    dismiss_dialog();

    // 6: strict validation (ADR-0022)
    window.localStorage.setItem(board_key,
        JSON.stringify({ board: [1], layout: 12, won: false, last_modified: Date.now() }));
    construct('6', null, '#bingo-container', 5, true, TEST_SEED);
    ok('6. corrupt stored board (layout 12) regenerates a 5x5 instead of a 12x12 or crash',
       cell_count() === 25, `cells: ${cell_count()}`);
    await wait(900);  // the regenerated board is not winning, but earlier replays may still land
    dismiss_dialog();

    // 9: fit_text overflow (ISSUES q3, automatable half)
    await wait(500);
    let overflowing = 0;
    const font_sizes = new Set();
    $('#bingo-container .bingo-cell').each(function () {
        const span = this.firstElementChild;
        if (span.offsetHeight > this.clientHeight || span.offsetWidth > this.clientWidth) {
            overflowing++;
        }
        font_sizes.add(getComputedStyle(this).fontSize);
    });
    ok('9. fit_text leaves no cell overflowing', overflowing === 0,
       `overflowing: ${overflowing}, font sizes: ${Array.from(font_sizes).join(', ')}`);
    info('9b. ResizeObserver feedback loop (ISSUES q3)',
         'manual: resize the browser window and watch the board - text size should settle, never oscillate');

    // 7: too few points (ADR-0013)
    strip_board_param();
    clear_test_boards();
    construct('7', ['a', 'b', 'c', 'd']);
    ok('7. too-few-points list shows error notice instead of a board',
       $('#bingo-container .bingo-notice-error').length === 1 && cell_count() === 0,
       `notices: ${$('#bingo-container .bingo-notice-error').length}, cells: ${cell_count()}`);

    // 8: oversized layout shrinks (ADR-0013)
    strip_board_param();
    clear_test_boards();
    const app8 = construct('8', Array.from({ length: 26 }, (_, i) => 'punkt ' + i), '#bingo-container', 7);
    ok('8. layout 7 with 26 points shrinks to 5x5',
       cell_count() === 25 && app8.layout === 5, `cells: ${cell_count()}, layout: ${app8.layout}`);

    // 10: 7x7 toggle cost (ISSUES q4, desktop number)
    strip_board_param();
    clear_test_boards();
    construct('10', null, '#bingo-container', 7);
    ok('10. builtin list renders 7x7 = 49 cells', cell_count() === 49, `cells: ${cell_count()}`);
    const start = performance.now();
    for (let i = 0; i < 10; i++) {
        $('#bingo-container .bingo-cell').eq(i * 3).trigger('click');
    }
    const ms_per_click = (performance.now() - start) / 10;
    info('10b. cost per cell toggle at 7x7 (ISSUES q4)',
         `${ms_per_click.toFixed(1)} ms/click on this machine; judge this against a low-end tablet`);

    // 11: reaping stamps valid boards that lack last_modified instead of destroying them (ADR-0024)
    strip_board_param();
    clear_test_boards();
    const untimestamped = {
        board: Array.from({ length: 16 }, (_, i) => ({ text: 'p' + i, checked: false })),
        layout: 4
    };
    window.localStorage.setItem('meeting-bingo:a1', JSON.stringify(untimestamped));
    created_keys.add('a1');
    const app11 = construct('11a', null, '#bingo-container', 5, false, 'a1');
    const saved11 = JSON.parse(window.localStorage.getItem('meeting-bingo:a1') || 'null');
    ok('11. untimestamped valid board is kept, stamped, and reloaded (not regenerated)',
       app11.board.layout === 4 && cell_count() === 16 &&
       saved11 && Number.isInteger(saved11.last_modified),
       `layout: ${app11.board.layout}, cells: ${cell_count()}, last_modified: ${saved11 && saved11.last_modified}`);

    // 12: stale and corrupt entries are still reaped outright (ADR-0023 / ADR-0022)
    strip_board_param();
    clear_test_boards();
    const stale = {
        board: Array.from({ length: 16 }, (_, i) => ({ text: 'p' + i, checked: false })),
        layout: 4,
        last_modified: Date.now() - 40 * 24 * 60 * 60 * 1000
    };
    window.localStorage.setItem('meeting-bingo:a2', JSON.stringify(stale));
    created_keys.add('a2');
    window.localStorage.setItem('meeting-bingo:a3', JSON.stringify({ board: [{ text: 'x', checked: false }], layout: 12 }));
    created_keys.add('a3');
    construct('12a', null, '#bingo-container', 5, false, 'b1');
    ok('12. stale and corrupt boards are removed at startup',
       window.localStorage.getItem('meeting-bingo:a2') === null &&
       window.localStorage.getItem('meeting-bingo:a3') === null,
       `a2: ${window.localStorage.getItem('meeting-bingo:a2') === null ? 'removed' : 'survived'}, ` +
       `a3: ${window.localStorage.getItem('meeting-bingo:a3') === null ? 'removed' : 'survived'}`);
    clear_test_boards();

    // 13: an explicit force_disclaimer:false must win over the class default
    // (the old || turned an explicit false into true, killing the hook).
    strip_board_param();
    window.localStorage.removeItem(disclaimer_flag_key);
    const app13 = construct('13a', null, '#bingo-container', 5, false, 'c1', null, null, false);
    ok('13. force_disclaimer:false builds a playable board without any disclaimer dialog',
       app13.force_disclaimer === false && !$('#dialog').is(':visible') && cell_count() === 25,
       `force_disclaimer: ${app13.force_disclaimer}, dialog visible: ${$('#dialog').is(':visible')}, cells: ${cell_count()}`);

    // 14: the disclaimer flag marks acknowledgement, not display (ADR-0030):
    // a forced disclaimer with the flag cleared must not set it until dismissed.
    strip_board_param();
    clear_test_boards();
    window.localStorage.removeItem(disclaimer_flag_key);
    construct('14a', null, '#bingo-container', 5, false, 'd1');
    await wait(300);
    const flag_shown = window.localStorage.getItem(disclaimer_flag_key);
    const dialog_open = $('#dialog').is(':visible');
    dismiss_dialog();
    ok('14. disclaimer flag unset while only shown, set once dismissed',
       dialog_open && flag_shown === null && window.localStorage.getItem(disclaimer_flag_key) !== null,
       `flag while shown: ${flag_shown}, flag after dismiss: ${window.localStorage.getItem(disclaimer_flag_key)}`);

    // 15: uppercase ?board= links load the intended board instead of a new one (ADR-0031)
    strip_board_param();
    clear_test_boards();
    window.history.replaceState(null, '', window.location.pathname + '?board=AB12');
    const app15 = construct('15a', null, '#bingo-container', 4);
    created_keys.add('ab12');
    $('#bingo-container .bingo-cell').eq(0).trigger('click');  // first save; new boards persist on toggle
    ok('15. uppercase ?board=AB12 normalizes to ab12, loads its board, rewrites the URL lowercase',
       app15.seed === 'ab12' && cell_count() === 16 &&
       new URLSearchParams(window.location.search).get('board') === 'ab12' &&
       window.localStorage.getItem('meeting-bingo:ab12') !== null,
       `seed: ${app15.seed}, cells: ${cell_count()}, url board: ${new URLSearchParams(window.location.search).get('board')}`);
    $('#bingo-container .bingo-cell').eq(0).trigger('click');

    // tidy: leave no harness state behind
    remove_confetti();
    for (let i = 0; i < 5; i++) {  // untoggle the test win so stored boards match a clean state
        if ($('#bingo-container .bingo-cell').eq(i).hasClass('bingo-highlight')) {
            $('#bingo-container .bingo-cell').eq(i).trigger('click');
        }
    }
    clear_test_boards();
    if (!had_flag) {
        window.localStorage.removeItem(disclaimer_flag_key);
    }

    const pass = $('.pass').length;
    const fail = $('.fail').length;
    $('#summary').text(fail === 0 ? `done: ${pass} PASS, ${fail} FAIL` : `done: ${pass} PASS, ${fail} FAIL <- investigate`);
}

$(document).ready(function () {
    if (window.location.protocol === 'file:') {
        $('#file-warning').prop('hidden', false);
    }
    $('#run').on('click', () => run_all());
    run_all();
});
