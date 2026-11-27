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
    DISCLAIMER_CONTENT_ELEMENTS_DEFAULT = [
        $('<p>').text("Det här är HUMOR."),
        $('<p>').text("Listan kan med fördel användas av folk som varit på för många årsmöten och är lite trötta på saker som inte fungerar."),
        $('<p>').text("Ett sätt att avreagera sig utan att alla andra får lida för det helt enkelt."),
        $('<p>').text("Användningsområden som ej rekommenderas är att bocka av så mycket som möjligt och sedan använda den för att kritisera mötet."),
        $('<p>').text("Det är inte bara drygt, det är också förbannat opedagogiskt.")
    ]
    DISCLAIMER_FORCE_READ = true
    
    constructor(input_points=null, parent_element=null, layout=null, debug=null, seed=null, win_callback=null, disclaimer_content=null, force_disclaimer=null) {
        this.debug_enabled = debug || false
        this.app_name = 'BingoApp';
        this.app_version = '3.0.0';
        this.log('Application initiated')
        this.debug('Debug mode activated')

        this.win_callback = typeof win_callback === 'function' ? win_callback : () => this.#default_win_callback();

        this.points = input_points || this.POINT_LIST_DEFAULT;  // Load explicitly set points, then globally declared "point_list", then builtin "point_list_default", whichever exists first and is not null/undefined
        this.parent_element = parent_element || '#bingo-container';
        this.layout = (Number.isInteger(layout) && layout >= 4 && layout <= 7) ? layout : this.LAYOUT_DEFAULT;  // Defaults to 5 if not reasonable

        this.force_disclaimer = force_disclaimer || this.DISCLAIMER_FORCE_READ
        this.disclaimer_content = disclaimer_content || this.DISCLAIMER_CONTENT_ELEMENTS_DEFAULT  // Can be a list, string or something else that can be interpreted as DOM/jQuery elements :)
        
        // Ensure reasonable seed by checking get parameters first, then if something is declared when constructing the app, and then generating a new seed as fallback
        this.seed = this.get_seed_from_url() || seed || this.generate_seed()
        // In case someone inputs something bad
        if (this.validate_seed() !== true) {
            this.log('Invalid seed detected, generating board from new seed')
            this.seed = this.generate_seed()
        }
        // Push seed to URL bar to ensure that it exists in case of reload
        this.set_seed_to_url(this.seed)
        
        // Load board from localstorage if exists
        this.board = this.get_local_board()

        // Generate board layout if not already created by loading
        if (this.board === null){
            this.board = this.generate_board()
        }

        // Read back layout in case it's off from expected, should not be needed but just in case
        this.layout = this.board.layout

        // Render application/game board
        this.render()

        // Evaluate game state
        this.evaluate_state()

        // Handle mandatory disclaimer
        this.#view_disclaimer_if_necessary()
    }

    #load_points_in_order(inp) {
        if (Array.isArray(inp) && inp.length > 0) {
            this.debug('Loaded points from provided input')
            return inp
        }
        try {
            if (Array.isArray(point_list) && point_list.length > 0) {
                return [...point_list];
            }
        } catch (e) {
            // Expected: point_list does not exist yet, ignore and continue
        }
        return this.POINT_LIST_DEFAULT
    }

    #view_disclaimer_if_necessary() {
        let state = window.localStorage.getItem('disclaimer')
        if (!state && this.force_disclaimer){
            this.log('Disclaimer not read and force enabled, displaying it now')
            this.disclaimer()
            window.localStorage.setItem('disclaimer', true)
        }
    }

    evaluate_state() {
        if (this.check_rows() || this.check_cols()) {
            this.debug('Winning state detected')
            this.#handle_winning()
        } else {
            this.board.won = false
        }
    }

    #handle_winning() {
        setTimeout(() => {
            if ($('#rain').length === 0) {
                $('body').append($('<canvas>').attr("id", "rain").css({
                    position: "fixed",
                    top: "0",
                    left: "0",
                    width: "100%",
                    height: "100%",
                    "z-index": "-1"
                }))
                this.log("CONFETTI!");
                try { 
                    //If the required library exists, we can run this
                    var confettiSettings = { "target": "rain", "max": "80", "size": "3", "animate": true, "props": ["square", "line"], "colors": [[165, 104, 246], [230, 61, 135], [0, 199, 228], [253, 214, 126]], "clock": "25" };
                    var confetti = new ConfettiGenerator(confettiSettings);
                    confetti.render();
                }
                catch (err) {
                    this.log('The Confetti is a lie.')
                }
            }
            if (!this.board.won) {
                this.board.won = true
                this.set_local_board()
                this.win_callback()
            }
        }, 500);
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

    get_local_board() {
        this.debug('Getting state from local storage')
        return JSON.parse(window.localStorage.getItem(this.seed))
    }

    set_local_board() {
        this.debug('Pushing state to local storage')
        window.localStorage.setItem(this.seed, JSON.stringify(this.board))
    }

    render() {
        this.debug('Rendering board');
        let root_element = $(this.parent_element);

        const layout = this.board.layout;
        const totalCells = layout * layout;

        let wrapper = $('<div>', {
            'class': 'bingo-embed-wrapper',
            'lang': 'sv',
            'style': `--grid-size: ${layout};`
        });

        let board = $('<div>', { 'class': 'bingo-board' });

        for (let index = 0; index < totalCells; index++) {
            const square = this.board.board[index];

            let cell = $('<div>', {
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

        let fontSize = 22; // Higher ceiling for boards with shorter prompts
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
            fontSize -= 0.5;
            cells.css('font-size', fontSize + 'px');
        }
    }

    render_old() {
        this.debug('Rendering board')
        let root_element = $(this.parent_element)
        root_element.addClass('row')
        let table = $('<table>', { 'class': 'bingo-table' })
        for (let i = 0; i < this.board.layout; i++) {
            let row = $('<tr>', { 'class': 'bingo-row' })
            for (let j = 0; j < this.board.layout; j++) {
                let cell = $('<td>', {'data-bingo-square-index': i * this.board.layout + j, 'class': 'bingo-cell', 'click': this.toggle_square.bind(this) }).append($('<div>', { 'class': 'bingo-cell-container' }).append($('<p>', { 'class': 'bingo-text' }).text(this.board.board[i * this.board.layout + j].text)))
                if (this.board.board[i * this.board.layout + j].checked){ cell.addClass('bingo-highlight') }
                row.append(cell)
            }
            table.append(row)
        }
        root_element.empty()
        root_element.append(table)
        this.debug('Finished render')
    }

    toggle_square(event) {
        let index = parseInt(event.target.closest('.bingo-cell').dataset.bingoSquareIndex)
        this.debug('Toggling ' + this.board.board[index].text + ' to ' + !this.board.board[index].checked)
        
        this.board.board[index].checked = !this.board.board[index].checked // Flip checked when pressed
        
        this.set_local_board()
        this.render()
        this.evaluate_state()
    }

    generate_board() {
        this.debug('Generating board from scratch')
        let seed = parseInt(this.seed, 16) // Seed has to be an int in this process
        let current_index = this.points.length, temporary_value, random_index;
        let points = [...this.points]  // local copy to not modify input points

        let pseudo_random = function () {
            let x = Math.sin(seed++) * 10000;
            return x - Math.floor(x);
        };
        this.debug('Shuffling board')
        while (0 !== current_index) {
            // Pick a remaining element...
            random_index = Math.floor(pseudo_random() * current_index);
            current_index -= 1;

            // And swap it with the current element.
            temporary_value = points[current_index];
            points[current_index] = points[random_index];
            points[random_index] = temporary_value;
        }
        this.debug('Arranging board')
        // Slice and populate data
        let board = points.slice(0, this.layout * this.layout)
        let board_data = []
        for (let i = 0; i < board.length; i++) {
            board_data.push({
                'text': board[i],
                'checked': false
            });
        }
        let data = {
            'board_id': this.seed,
            'layout': this.layout,
            'board': board_data,
            'won': false
        }
        this.debug('Finished board generation: ' + JSON.stringify(data))
        return data
    }

    get_seed_from_url() {
        let params = new URLSearchParams(window.location.search);
        return params.get('board')
    }

    set_seed_to_url(val) {
        const query = val ? `?board=${encodeURIComponent(val)}` : '';
        const newUrl = window.location.pathname + query + window.location.hash;

        if (window.location.href.endsWith(newUrl)) return;

        window.history.pushState({ board: val }, '', newUrl);
    }

    validate_seed() {
        const re = new RegExp(/^[\da-f]*$/);
        return (this.seed !== '' && this.seed !== undefined && this.seed !== null && re.test(this.seed));
    }

    generate_seed() {
        return Math.random().toString(16).split(".")[1];
    }

    seed_to_int(seed) {
        return parseInt(seed, 16);
    }

    log(msg) {
        console.log(this.app_name + ' v' + this.app_version + ': ' + msg)
    }
    
    debug(msg) {
        if (this.debug_enabled === true) {
            this.log('DEBUG - ' + msg)
        }
    }

    // Dialogue stuff
    #default_win_callback() {
        const content = $('<div>').append(
            $('<p>').text('Du fick bingo!'),
            $('<p>').text('Vi förstår att möten kan vara dötrist och tråkigt och alldeles underbart, och du har våra sympatier.'),
            $('<p>').text('Med det sagt vill vi påminna om vår disclaimer och råder dig att samla ihop konstruktiv kritik till mötespresidiet.'),
            $('<p>').text('På så sätt blir civilsamhället lite bättre, och du gör alla en stor tjänst. <3')
        )
        this.dialogue_helper('Grattis/Beklagar sorgen!', content)
    }

    disclaimer() {
        const content = $('<div>').append(this.disclaimer_content)
        this.dialogue_helper('Disclaimer', content)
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
        const content = $('<div>').append(
            $('<p>').text('Den här applikationen sätter inga kakor i din webbläsare!'),
            $('<p>').append($('<span>').html('Däremot sparas data om dina brickor samt huruvida vi visat dig disclaimern eller inte i din webbläsares <a href="https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage" target="_blank">localstorage</a>.')),
            $('<p>').append($('<span>').html('Om du av någon anledning skulle vara principiellt emot detta så kan du klicka <a href="#" onclick="window.localStorage.clear()">här</a> och stänga webbläsarfliken så kommer all den datan raderas från din webbläsare.')),
            $('<p>').text('Observera att om du tar bort den sparade datan så kommer Disclaimern att visas nästa gång du besöker sidan, och din progress för eventuella brickor kommer vara raderad.')
        )
        this.dialogue_helper('Kakor', content)
    }

    board_info() {
        let content = $('<div>').css({ "height": window.innerHeight / 2, overflow: "auto" }).append(
            $('<p>').text("Just nu så finns " + this.points.length + " stycken olika saker som kan hamna på bingobrickan\nFler saker kan tillkomma framöver, samt funktionen att välja vilka som är möjliga att få med i sin bricka.")
        );
        this.points.forEach((p, i) => {
            content.append($('<p>').text(p))
        });
        this.dialogue_helper('Brickor', content)
    }

    dialogue_helper(title, content) {
        content.addClass("bingo-popup-container")
        let diag = $('<div>').attr("id", "dialog").attr("title", title).html(content);
        $('#bingo-container').append(diag);

        $( function () {
            $("#dialog").dialog({
                autoOpen: true, //Autoopen is OK since we're creating the element dynamically, and calling open manually can lead to element not initialized properly before call
                modal: true,
                width: "40%",
                buttons: {
                    OK: function () {
                        $(this).dialog("close");
                        $("#dialogue").remove();
                    }
                },
            });
        });
    }
}