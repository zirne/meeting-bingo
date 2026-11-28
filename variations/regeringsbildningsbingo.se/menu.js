class Menu {
    about() {
        const content = $('<div>').append(
        $('<p>').text('Efter den 13 september förväntades kaos, och någonstans behöver man bara skratta åt eländet.'),
        $('<p>').text('För övrigt anser jag att Twitter (X) bör kallas för "Kryss".'),
        )
        this.#dialogue('Om ' + app.app_name + ' ' + app.app_version, content)
    }

    disclaimer(){
        app.disclaimer()
    }

    board_info() {
        app.board_info()
    }

    license() {
        app.license()
    }

    cookies() {
        app.cookies()
    }

    generate_new_board() {
        window.location.replace(document.location.pathname)
    }

    win_callback() {
        const content = $('<div>').append(
            $('<p>').text('Du fick bingo!'),
            $('<p>').text('Allting är kaos, och vi får trösta oss med att det åtminstone är underhållande. :)'),
        )
        this.#dialogue('Grattis/Beklagar', content)
    }

    #dialogue(title, content) {
        content.addClass("bingo-popup-container")

        const stale_dialog = $("#dialog")
        if (stale_dialog.length) {
            try { stale_dialog.dialog("destroy") } catch (e) {}
            stale_dialog.remove()
        }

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
                        $(this).dialog("destroy");
                        $(this).remove();
                    }
                },
            });
        });
    }
}