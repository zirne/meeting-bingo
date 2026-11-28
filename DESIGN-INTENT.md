# Design Intent When Initially creating the app

This repo contains a bingo app with the following primary goals:
- Core code should stay as lightweight and dependency free as possible
- The bingo board should look good on Desktop, tablets and phones. Text should be readable without having to zoom.
- Implementing it on a third party site should be as easy as sourcing the app.js and style.css, declaring a target, and instancing the BingoApp-class
- Board data format can be changed without worrying about backwards-compatibility too much, but if it's easy to implement conversion we can
- Everything is stored in the client browser. There's no "cheating" to consider since it's a bingo board made for fun, and having server-side code means higher complexity and difficulties to customize integrations on third-party sites. This makes us dependent on Javascript and localstorage being enabled, this is okay.

# Choices made when writing first version
- jQuery for ease of implementation, lightweight compared to big frameworks, familiarity with it for me
- Bootstrap for ease of managing multiple device types without having to write too much custom CSS, since CSS is a headache I don't wanted to deal with