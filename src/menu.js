class Menu {
    constructor(app) {
        this.app = app
    }

    about() {
        const content = $('<div>').append(
        $('<p>').append($('<span>').html('Den här sidan är baserad på en bingobricka framställd av <a href="https://twitter.com/garpebring/status/982699960830431236" target="_blank">Mimmi Garpebring</a> i samband med en gruppchatt mellan Mimmi, Saga Löved och Erik Einarsson.')),
        $('<p>').append($('<span>').html('När Mimmi inte hittade någon bra bingogenerator på nätet så fick <a href="https://twitter.com/einarssonerik">Erik</a> den briljanta idén att bygga ihop det själv, glatt påhejad av Mimmi och Saga.')),
        $('<p>').text('Det är resultatet av detta som ni nu bevittnar här.'),
        $('<p>').append($('<span>').html('Feature requests skickas till <a href="mailto:erik@avgåalla.nu">erik@avgåalla.nu</a>, nya saker att lägga in på brickorna genom att besvara <a href="https://twitter.com/garpebring/status/982699960830431236">denna Tweet</a>, buggrapporter hanteras på <a href="https://twitter.com/einarssonerik">Twitter</a>, klagomål på koncept/layout/annat skickas till <a href="mailto:dev/null@avgåalla.nu">dev/null@avgåalla.nu</a> där det kommer hanteras enligt <a href="https://en.wikipedia.org/wiki/Null_device">etablerad praxis</a>.'))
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