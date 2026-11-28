class BingoApp {
    POINT_LIST_DEFAULT = [
        'Ordningsfråga i ordningsfråga',
        'Ordningsfråga om beslutsordningen',
        'Mötesordförande citerar mötesordningen fel',
        'Mikrofonerna strular',
        'Streck i debatten-debatt > 15 min',
        'Okynnesvotering',
        'Rummet är en kvav öken',
        'Någon drar över talartiden och vägrar sluta prata',
        'Årsmötet vill ändra i budgetens personalposter',
        'Personval i rösträknar och/eller justerarval',
        'Folk utan yttranderätt yttrar sig',
        'Röstlängden är felaktig',
        'Proposition saknas',
        'Ingen revisor är på plats',
        'Årsmötet vill bryta mot stadgarna',
        '"På min tid"',
        'Någon däremot? "Nej"',
        '"Finns handlingarna utskrivna någonstans?"',
        'Det saknas kandidater, vakantställning',
        'Det saknas kandidater, golvnominering',
        'Styrelsen hävdar praxis',
        'Årsredovisningen ej färdig',
        'En motion ingen förstår',
        'Någon tar upp en stadgeändring som övrig fråga',
        'Mötesordförande läser upp fel att-sats',
        'Mötesordförande mumlar i rask takt',
        'Något kallas odemokratiskt',
        'Ingen vet vilken version av ett dokument som gäller',
        'För få eluttag',
        'Någon blir mansplainad',
        'Oläsbar powerpoint',
        'Tävling i vem som kan flest svåra ord',
        'Någon hotar med att avgå',
        'Teknikstrul följt av livlig diskussion om lösning',
        'Justerarna lämnar innan mötets slut',
        'Någon kallas rättshaverist',
        'Överkomplicerad energizer',
        'Stadgarna säger emot sig själva',
        'Rösträknarna kommer fram till olika slutsiffror',
        'Någon tar fram basrösten och slår näven i talarstolen',
        'Kaffet tar slut',
        '"Den svenska lagstiftningen för föreningar säger"',
        'Mötesordförande glömmer vilken punkt mötet är på',
        'Wifi strular',
        'Något annat än en ordförandeklubba agerar ordförandeklubba',
        'Någons telefon ringer under beslut',
        'Rösträknarna glömmer att meddela resultat av sluten omröstning',
        'Mötesordförande suckar högljutt åt någons förslag',
        'Någon har tappat bort sitt röstkort',
        'Röstlängden justeras två gånger inom en timme',
        'Maten är försenad/kan vi skjuta på maten så vi blir klara',
        'Folk utan yrkanderätt yrkar',
        'Folk utan rösträtt röstar',
        'Talarlisteskämt ingen skrattar åt',
        'Det tar lite för lång tid för årsmötet att komma ihåg vilka valberedarna är',
        'Mötesordförande börjar argumentera för en ståndpunkt i sakfråga',
    ];
    LAYOUT_DEFAULT = 5;
    LAYOUT_MIN = 4;
    LAYOUT_MAX = 7;
    REAP_AFTER_DAYS_DEFAULT = 30;
    MILLISECONDS_PER_DAY = 86400000;
    DISCLAIMER_CONTENT_ELEMENTS_DEFAULT = [
        $('<p>').text("Det här är HUMOR."),
        $('<p>').text("Listan kan med fördel användas av folk som varit på för många årsmöten och är lite trötta på saker som inte fungerar."),
        $('<p>').text("Ett sätt att avreagera sig utan att alla andra får lida för det helt enkelt."),
        $('<p>').text("Användningsområden som ej rekommenderas är att bocka av så mycket som möjligt och sedan använda den för att kritisera mötet."),
        $('<p>').text("Det är inte bara drygt, det är också förbannat opedagogiskt.")
    ];
    DISCLAIMER_FORCE_READ = true;
    STORAGE_PREFIX = 'meeting-bingo'
    WIN_DELAY_MS = 500
    FIT_TEXT_MAX_FONT_SIZE = 22
    FIT_TEXT_FONT_STEP = 0.5
    BOARD_INFO_HEIGHT_DIVISOR = 2
    #confetti = null
    
    constructor(input_points=null, parent_element=null, layout=null, debug=null, seed=null, win_callback=null, disclaimer_content=null, force_disclaimer=null, reap_after_days=null) {
        this.debug_enabled = debug || false
        this.app_name = 'BingoApp';
        this.app_version = '3.2.0';
        this.log('Application initiated')
        this.debug('Debug mode activated')

        // Detect blocked/unavailable localStorage up front so the app can run without persistence
        this.storage_ok = this.#probe_storage()
        if (!this.storage_ok) {
            this.log('Local storage is blocked, the app will run without saving anything')
        }

        this.win_callback = typeof win_callback === 'function' ? win_callback : () => this.#default_win_callback();

        this.points = input_points || this.POINT_LIST_DEFAULT;
        this.parent_element = parent_element || '#bingo-container';
        this.layout = (Number.isInteger(layout) && layout >= this.LAYOUT_MIN && layout <= this.LAYOUT_MAX) ? layout : this.LAYOUT_DEFAULT;

        // ?? not ||: an explicit false must be able to turn the disclaimer off.
        this.force_disclaimer = force_disclaimer ?? this.DISCLAIMER_FORCE_READ
        this.disclaimer_content = disclaimer_content || this.DISCLAIMER_CONTENT_ELEMENTS_DEFAULT  // Can be a list, string or something else that can be interpreted as DOM/jQuery elements :)
        this.reap_after_days = (Number.isInteger(reap_after_days) && reap_after_days >= 0) ? reap_after_days : this.REAP_AFTER_DAYS_DEFAULT
        
        // Ensure reasonable seed by checking get parameters first, then if something is declared when constructing the app, and then generating a new seed as fallback
        this.seed = this.get_seed_from_url() || seed || this.generate_seed()
        // Shared ?board= links are hand-copied and can arrive uppercase: lowercase
        // at the boundary so a link's case never silently changes the board (ADR-0031)
        this.seed = String(this.seed).toLowerCase()
        // Malformed seeds from URL or caller must not reach the storage keys
        if (this.validate_seed() !== true) {
            this.log('Invalid seed detected, generating board from new seed')
            this.seed = this.generate_seed()
        }
        // Mirror seed to URL bar to ensure that it exists in case of reload, replacing instead of pushing so Back leaves the page as expected
        this.set_seed_to_url(this.seed)
        
        // Prune boards left untouched for longer than reap_after_days before loading
        this.#reap_boards()

        this.board = this.get_local_board()

        if (this.board === null){
            // With too few points to build even the smallest board, show an error instead of a board
            if (this.points.length < this.LAYOUT_MIN * this.LAYOUT_MIN) {
                const msg = 'Det går inte att bygga brickan: för få punkter (' + this.points.length + ' st, minst ' + (this.LAYOUT_MIN * this.LAYOUT_MIN) + ' krävs).'
                this.log(msg)
                this.#render_notice(msg, 'bingo-notice-error')
                this.#view_disclaimer_if_necessary()
                return
            }
            // Fit oversized layouts to what the point list can actually fill
            const largest_fitting = Math.floor(Math.sqrt(this.points.length))
            if (this.layout > largest_fitting) {
                this.log('Point list too short for layout ' + this.layout + ', shrinking to ' + largest_fitting)
                this.layout = largest_fitting
            }
            this.board = this.generate_board()
        }

        // Read back layout in case it's off from expected, should not be needed but just in case
        this.layout = this.board.layout

        // `won` mirrors the current winning state, not "has ever won": a saved board
        // that IS currently winning celebrates again on load and evaluate_state
        // resyncs storage either way (ADR-0029)
        this.board.won = false

        this.render()

        this.evaluate_state()

        this.#view_disclaimer_if_necessary()
    }

    #view_disclaimer_if_necessary() {
        if (!this.storage_ok) {
            if (this.force_disclaimer) {
                this.log('Disclaimer read state cannot be stored, displaying it for this load')
                this.disclaimer()
            }
            return
        }
        let state = window.localStorage.getItem(this.STORAGE_PREFIX + ':disclaimer')
        if (state === null) {
            const legacy_state = window.localStorage.getItem('disclaimer')
            if (legacy_state !== null) {
                this.debug('Migrating legacy disclaimer flag')
                window.localStorage.setItem(this.STORAGE_PREFIX + ':disclaimer', legacy_state)
                window.localStorage.removeItem('disclaimer')
                state = legacy_state
            }
        }
        if (!state && this.force_disclaimer){
            this.log('Disclaimer not read and force enabled, displaying it now')
            // Flag marks acknowledgement: it is written when the dialog is dismissed,
            // not when shown, so closing the tab mid-dialog resurfaces it (ADR-0030).
            this.disclaimer(() => window.localStorage.setItem(this.STORAGE_PREFIX + ':disclaimer', true))
        }
    }

    evaluate_state() {
        if (this.check_rows() || this.check_cols()) {
            this.debug('Winning state detected')
            this.#handle_winning()
        } else {
            if (this.board.won) {
                this.debug('Winning state ended, tearing down the celebration')
                this.board.won = false
                this.set_local_board()
                this.#stop_confetti()
            }
        }
    }

    #handle_winning() {
        setTimeout(() => {
            // The state can end during the delay (fast uncheck); don't celebrate a stale win
            if (!(this.check_rows() || this.check_cols())) {
                return
            }
            this.#start_confetti()
            if (!this.board.won) {
                this.board.won = true
                this.set_local_board()
                this.win_callback()
            }
        }, this.WIN_DELAY_MS);
    }

    #start_confetti() {
        if ($('#rain').length > 0) {
            return
        }
        // The celebration is a site-wide layer painted *behind* the board on purpose
        // (readable board, clickable UI): z-index 0 + pointer-events:none keep the page
        // operable while style.css lifts .bingo-embed-wrapper above the canvas. There is
        // deliberately no confetti configuration surface - integrators who want their own
        // celebration pass their own win_callback (ADR-0027).
        $('body').append($('<canvas>').attr("id", "rain").css({
            position: "fixed",
            top: "0",
            left: "0",
            width: "100%",
            height: "100%",
            "z-index": "0",
            "pointer-events": "none"
        }))
        this.log("CONFETTI!");
        try {
            // confetti-js is optional; the generator throws when the CDN script never loaded
            const confettiSettings = { "target": "rain", "max": "80", "size": "3", "animate": true, "props": ["square", "line"], "colors": [[165, 104, 246], [230, 61, 135], [0, 199, 228], [253, 214, 126]], "clock": "25" };
            this.#confetti = new ConfettiGenerator(confettiSettings);
            this.#confetti.render();
        }
        catch (err) {
            this.log('The Confetti is a lie.')
        }
    }

    #stop_confetti() {
        try {
            // clear() stops the animation loop; a half-loaded CDN generator may lack it
            this.#confetti?.clear();
        }
        catch (err) {
            this.log('The Confetti is a lie.')
        }
        this.#confetti = null
        $('#rain').remove()
    }

    check_rows(input=null) {
        // Input parameter is a hack to allow to use in check_cols function
        if (input === null) {
            this.debug('Checking rows for ' + this.board.layout + ' in a row')
            input = this.board.board
        }
        for (let i = 0; i < input.length; i += this.board.layout){
            const chunk = input.slice(i, i + this.board.layout)
            if (chunk.every(obj => obj.checked === true)) {
                this.debug('Found ' + this.board.layout + ' sequential matches')
                return true
            }
        }
        return false
    }

    check_cols() {
        // Flip the array to column order, then test it as if it were rows
        this.debug('Checking columns for ' + this.board.layout + ' in a row')
        const columns = Array.from(
            { length: this.board.layout * this.board.layout },
            (_, i) => this.board.board[(i % this.board.layout) * this.board.layout + Math.floor(i / this.board.layout)]
        );
        return this.check_rows(columns)
    }

    board_storage_key() {
        return this.STORAGE_PREFIX + ':' + this.seed
    }

    #probe_storage() {
        const probe_key = this.STORAGE_PREFIX + ':storage-probe'
        try {
            window.localStorage.setItem(probe_key, '1')
            window.localStorage.removeItem(probe_key)
            return true
        } catch (e) {
            return false
        }
    }

    get_local_board() {
        if (!this.storage_ok) {
            this.debug('Storage is blocked, nothing to load')
            return null
        }
        this.debug('Getting state from local storage')
        const key = this.board_storage_key()
        let raw = window.localStorage.getItem(key)
        const legacy = raw === null
        if (legacy) {
            raw = window.localStorage.getItem(this.seed)  // Pre-namespacing key, supports older versions
        }
        if (raw === null) {
            return null
        }
        try {
            const data = JSON.parse(raw)
            if (!this.#is_valid_board_data(data)) {
                this.log('Stored board data was malformed, generating a new board')
                return null
            }
            if (legacy) {
                this.debug('Migrating board from legacy un-prefixed storage key')
                window.localStorage.setItem(key, JSON.stringify(data))
                window.localStorage.removeItem(this.seed)
            }
            return data
        } catch (e) {
            this.log('Stored board data was unreadable, generating a new board')
            return null
        }
    }

    #is_valid_board_data(data) {
        if (!data || !Array.isArray(data.board) || !Number.isInteger(data.layout)) {
            return false
        }
        if (data.layout < this.LAYOUT_MIN || data.layout > this.LAYOUT_MAX) {
            return false
        }
        if (data.board.length !== data.layout * data.layout) {
            return false
        }
        return data.board.every(
            (cell) => cell && typeof cell.text === 'string' && typeof cell.checked === 'boolean')
    }

    set_local_board() {
        if (!this.storage_ok) {
            this.debug('Storage is blocked, skipping save')
            return
        }
        this.debug('Pushing state to local storage')
        this.board.last_modified = Date.now()
        window.localStorage.setItem(this.board_storage_key(), JSON.stringify(this.board))
    }

    #reap_boards() {
        if (!this.storage_ok) {
            this.debug('Storage is blocked, nothing to reap')
            return
        }
        this.debug('Reaping boards older than ' + this.reap_after_days + ' days')
        const cutoff = Date.now() - this.reap_after_days * this.MILLISECONDS_PER_DAY
        const keys = Object.keys(window.localStorage).filter(
            (key) => key.startsWith(this.STORAGE_PREFIX + ':') && key !== this.STORAGE_PREFIX + ':disclaimer')
        let reaped = 0
        let stamped = 0
        keys.forEach((key) => {
            let data = null
            try { data = JSON.parse(window.localStorage.getItem(key)) } catch (e) {}
            if (!data || !this.#is_valid_board_data(data)) {
                // Unreadable/corrupt entries are removed outright, never repaired (ADR-0022)
                window.localStorage.removeItem(key)
                reaped++
            } else if (!Number.isInteger(data.last_modified)) {
                // Pre-reaper boards: valid but untimestamped - start the clock now instead of destroying them (ADR-0024)
                data.last_modified = Date.now()
                window.localStorage.setItem(key, JSON.stringify(data))
                stamped++
            } else if (data.last_modified < cutoff) {
                window.localStorage.removeItem(key)
                reaped++
            }
        })
        if (reaped > 0) {
            this.debug('Reaped ' + reaped + ' old boards')
        }
        if (stamped > 0) {
            this.debug('Stamped ' + stamped + ' boards that had no timestamp')
        }
    }

    #render_notice(text, extra_class = '') {
        const wrapper = $('<div>', { 'class': 'bingo-embed-wrapper', 'lang': 'sv' });
        const notice = $('<div>', { 'class': ('bingo-notice ' + extra_class).trim() }).text(text);
        wrapper.append(notice);
        $(this.parent_element).empty().append(wrapper);
    }

    render() {
        this.debug('Rendering board');
        const root_element = $(this.parent_element);

        const layout = this.board.layout;
        const totalCells = layout * layout;

        const wrapper = $('<div>', {
            'class': 'bingo-embed-wrapper',
            'lang': 'sv',
            'style': `--grid-size: ${layout};`
        });

        const board = $('<div>', { 'class': 'bingo-board' });

        if (!this.storage_ok) {
            wrapper.append($('<div>', { 'class': 'bingo-notice bingo-notice-warning' }).text('Din webbläsare blockerar lokal lagring, så brickan och ditt framsteg kan inte sparas. Allt nollställs när du laddar om sidan.'));
        }

        for (let index = 0; index < totalCells; index++) {
            const square = this.board.board[index];

            const cell = $('<div>', {
                'data-bingo-square-index': index,
                'class': 'bingo-cell',
                'click': this.toggle_square.bind(this)
            }).append($('<span>').text(square.text));


            if (square.checked) {
                cell.addClass('bingo-highlight');
            }

            board.append(cell);
        }

        wrapper.append(board);
        root_element.empty().append(wrapper);

        // Fit text immediately and re-fit whenever the unknown parent div changes size
        this.fit_text(wrapper);
        if (typeof ResizeObserver !== 'undefined') {
            if (this.resize_observer) {
                this.resize_observer.disconnect();
            }
            this.resize_observer = new ResizeObserver(() => this.fit_text(wrapper));
            this.resize_observer.observe(wrapper[0]);
        }

        this.debug('Finished render');
    }

    fit_text(wrapper) {
        const cells = wrapper.find('.bingo-cell');
        if (!cells.length) return;

        let fontSize = this.FIT_TEXT_MAX_FONT_SIZE; // Higher ceiling for boards with shorter prompts
        const minFontSize = 7;

        cells.css({
            'font-size': fontSize + 'px',
            'line-height': '1.15'
        });

        while (fontSize > minFontSize) {
            let overflows = false;
            cells.each(function () {
                const span = this.firstElementChild;
                // Compare the actual text span's size against the cell's inner box
                if (span.offsetHeight > this.clientHeight || span.offsetWidth > this.clientWidth) {
                    overflows = true;
                    return false;
                }
            });

            if (!overflows) break;
            fontSize -= this.FIT_TEXT_FONT_STEP;
            cells.css('font-size', fontSize + 'px');
        }
    }

    toggle_square(event) {
        const index = parseInt(event.target.closest('.bingo-cell').dataset.bingoSquareIndex)
        this.debug('Toggling ' + this.board.board[index].text + ' to ' + !this.board.board[index].checked)
        
        this.board.board[index].checked = !this.board.board[index].checked
        
        this.set_local_board()
        this.render()
        this.evaluate_state()
    }

    generate_board() {
        this.debug('Generating board from scratch')
        let seed = parseInt(this.seed, 16) // Seed has to be an int in this process
        let current_index = this.points.length, temporary_value, random_index;
        const points = [...this.points]  // local copy to not modify input points

        const pseudo_random = function () {
            const x = Math.sin(seed++) * 10000;
            return x - Math.floor(x);
        };
        this.debug('Shuffling board')
        // Fisher-Yates fed by the seeded PRNG, so the same seed always yields the same board
        while (0 !== current_index) {
            random_index = Math.floor(pseudo_random() * current_index);
            current_index -= 1;

            temporary_value = points[current_index];
            points[current_index] = points[random_index];
            points[random_index] = temporary_value;
        }
        this.debug('Arranging board')
        const board = points.slice(0, this.layout * this.layout)
        const board_data = []
        for (let i = 0; i < board.length; i++) {
            board_data.push({
                'text': board[i],
                'checked': false
            });
        }
        const data = {
            'board_id': this.seed,
            'layout': this.layout,
            'board': board_data,
            'won': false,
            'last_modified': Date.now()
        }
        this.debug('Finished board generation: ' + JSON.stringify(data))
        return data
    }

    get_seed_from_url() {
        const params = new URLSearchParams(window.location.search);
        return params.get('board')
    }

    set_seed_to_url(val) {
        const query = val ? `?board=${encodeURIComponent(val)}` : '';
        const newUrl = window.location.pathname + query + window.location.hash;

        if (window.location.pathname + window.location.search + window.location.hash === newUrl) return;

        window.history.replaceState({ board: val }, '', newUrl);
    }

    validate_seed() {
        // + not *: emptiness is a shape failure here, not an accepted seed rescued downstream
        const re = new RegExp(/^[\da-f]+$/);
        return (this.seed !== '' && this.seed !== undefined && this.seed !== null && re.test(this.seed));
    }

    generate_seed() {
        return Math.random().toString(16).split(".")[1];
    }

    log(msg) {
        console.log(this.app_name + ' v' + this.app_version + ': ' + msg)
    }
    
    debug(msg) {
        if (this.debug_enabled === true) {
            this.log('DEBUG - ' + msg)
        }
    }

    #default_win_callback() {
        const content = $('<div>').append(
            $('<p>').text('Du fick bingo!'),
            $('<p>').text('Vi förstår att möten kan vara dötrist och tråkigt och alldeles underbart, och du har våra sympatier.'),
            $('<p>').text('Med det sagt vill vi påminna om vår disclaimer och råder dig att samla ihop konstruktiv kritik till mötespresidiet.'),
            $('<p>').text('På så sätt blir civilsamhället lite bättre, och du gör alla en stor tjänst. <3')
        )
        this.dialogue_helper('Grattis/Beklagar sorgen!', content)
    }

    disclaimer(close_callback = null) {
        const content = $('<div>').append(this.disclaimer_content)
        // close_callback acknowledges having read the disclaimer (ADR-0030)
        this.dialogue_helper('Disclaimer', content, close_callback)
    }

    license() {
        const content = $('<div>').append(
            $('<p>').text('MIT License'),
            $('<p>').text('Copyright 2018-' + new Date().getFullYear() + ' Erik Einarsson'),
            $('<p>').text('Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:'),
            $('<p>').text('The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.'),
            $('<p>').text('THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.')
        )
        this.dialogue_helper('Licens', content)
    }

    cookies() {
        const clear_link = $('<a>').attr('href', '#').text('här').on('click', () => {
            if (!this.storage_ok) return
            Object.keys(window.localStorage)
                .filter((key) => key.startsWith(this.STORAGE_PREFIX + ':'))
                .forEach((key) => window.localStorage.removeItem(key))
        })
        const content = $('<div>').append(
            $('<p>').text('Den här applikationen sätter inga kakor i din webbläsare!'),
            $('<p>').append($('<span>').html('Däremot sparas data om dina brickor samt huruvida vi visat dig disclaimern eller inte i din webbläsares <a href="https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage" target="_blank">localstorage</a>.')),
            $('<p>').append($('<span>').text('Om du av någon anledning skulle vara principiellt emot detta så kan du klicka '), clear_link, $('<span>').text(' och stänga webbläsarfliken så kommer all data från den här applikationen att raderas.')),
            $('<p>').text('Observera att om du tar bort den sparade datan så kommer Disclaimern att visas nästa gång du besöker sidan, och din progress för eventuella brickor kommer vara raderad.')
        )
        this.dialogue_helper('Kakor', content)
    }

    board_info() {
        const content = $('<div>').css({ "height": window.innerHeight / this.BOARD_INFO_HEIGHT_DIVISOR, overflow: "auto" }).append(
            $('<p>').text("Just nu så finns " + this.points.length + " stycken olika saker som kan hamna på bingobrickan\nFler saker kan tillkomma framöver, samt funktionen att välja vilka som är möjliga att få med i sin bricka.")
        );
        this.points.forEach((p, i) => {
            content.append($('<p>').text(p))
        });
        this.dialogue_helper('Brickor', content)
    }

    dialogue_helper(title, content, close_callback = null) {
        content.addClass("bingo-popup-container")

        const stale_dialog = $("#dialog")
        if (stale_dialog.length) {
            // jQuery UI 1.14 hoists the widget wrapper to body, but #dialog itself is
            // still globally reachable, so this teardown + the overlay sweep below keep
            // the one-dialog-per-page guarantee under hoisting (ADR-0028).
            try { stale_dialog.dialog("close") } catch (e) { this.debug('Dialog was already closed') }
            try { stale_dialog.dialog("destroy") } catch (e) { this.debug('No dialog instance to destroy') }
            stale_dialog.remove()
        }
        // Orphaned modal overlays from a hoisted dialog would block the whole page
        $('.ui-widget-overlay').remove();

        const diag = $('<div>').attr("id", "dialog").attr("title", title).html(content);
        $(this.parent_element).append(diag);

        diag.dialog({
            autoOpen: true, //Autoopen is OK since we're creating the element dynamically, and calling open manually can lead to element not initialized properly before call
            modal: true,
            width: "40%",
            // Fires on any dismissal (OK, X, or teardown replacement)
            close: function () {
                if (typeof close_callback === 'function') {
                    close_callback();
                }
            },
            buttons: {
                OK: function () {
                    $(this).dialog("close");
                    $(this).dialog("destroy");
                    $(this).remove();
                    $('.ui-widget-overlay').remove();
                }
            },
        });
    }
}