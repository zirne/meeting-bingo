class Menu {
    about() {
        const content = $('<div>').append(
        $('<p>').append($('<span>').html('Den här sidan är baserad på en bingobricka framställd av <a href="https://twitter.com/garpebring/status/982699960830431236" target="_blank">Mimmi Garpebring</a> i samband med en gruppchatt mellan Mimmi, Saga Löved och Erik Einarsson.')),
        $('<p>').append($('<span>').html('När Mimmi inte hittade någon bra bingogenerator på nätet så fick <a href="https://twitter.com/einarssonerik">Erik</a> den briljanta idén att bygga ihop det själv, glatt påhejad av Mimmi och Saga.')),
        $('<p>').text('Det är resultatet av detta som ni nu bevittnar här.'),
        $('<p>').append($('<span>').html('Feature requests skickas till <a href="mailto:erik@avgåalla.nu">erik@avgåalla.nu</a>, nya saker att lägga in på brickorna genom att besvara <a href="https://twitter.com/garpebring/status/982699960830431236">denna Tweet</a>, buggrapporter hanteras på <a href="https://twitter.com/einarssonerik">Twitter</a>, klagomål på koncept/layout/annat skickas till <a href="mailto:dev/null@avgåalla.nu">dev/null@avgåalla.nu</a> där det kommer hanteras enligt <a href="https://en.wikipedia.org/wiki/Null_device">etablerad praxis</a>.'))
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

    #dialogue(title, content) {
        content.addClass("bingo-popup-container")

        const stale_dialog = $("#dialog")
        if (stale_dialog.length) {
            try { stale_dialog.dialog("destroy") } catch (e) {}
            stale_dialog.remove()
        }

        let diag = $('<div>').attr("id", "dialog").attr("title", title).html(content);
        $(app.parent_element).append(diag);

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