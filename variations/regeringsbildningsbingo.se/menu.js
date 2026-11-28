class Menu {
    constructor(app) {
        this.app = app
    }

    about() {
        const content = $('<div>').append(
        $('<p>').text('Efter den 13 september förväntades kaos, och någonstans behöver man bara skratta åt eländet.'),
        $('<p>').text('För övrigt anser jag att Twitter (X) bör kallas för "Kryss".'),
        )
        this.#dialogue('Om ' + this.app.app_name + ' ' + this.app.app_version, content)
    }

    disclaimer(){
        this.app.disclaimer()
    }

    board_info() {
        this.app.board_info()
    }

    license() {
        this.app.license()
    }

    cookies() {
        this.app.cookies()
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

        const diag = $('<div>').attr("id", "dialog").attr("title", title).html(content);
        $(this.app.parent_element).append(diag);

        diag.dialog({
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
    }
}