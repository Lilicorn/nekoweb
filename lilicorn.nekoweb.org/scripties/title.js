window.onload = function() {
    let currentTitle = document.title;

    //a weblaphoz animáció
    const frames = [
        "icon/0.png", "icon/2.png", "icon/4.png", "icon/6.png", 
        "icon/8.png", "icon/10.png"
    ];
    const titles = [
        " ༝ ⋆ .˚⋆ ₊ ",
        " ⋆ .˚⋆ ₊ ⊹ ",
        " .˚⋆ ₊ ⊹ ⋆ ",
        " ˚⋆ ₊ ⊹ ⋆ .",
        " ₊ ⊹ ⋆ .˚⋆ ",
        " ⊹ ⋆ .˚⋆ ₊ ",
    ];
    
    const intro = [
        "ㅤㅤㅤㅤ",
        "ㅤㅤㅤㅤ"+ ".",
        "ㅤㅤㅤ"+ " .˚ ",
        "ㅤㅤ"+ " .˚⋆ ",
        "ㅤ"+ " .˚⋆ ₊ ",
        " .˚⋆ ₊ ⊹ ⋆ ",
        ".˚⋆ ₊ ⊹ ⋆ .",
        " ₊ ⊹ ⋆ . ˚⋆ ",
    ]
    //const flicker=["", "𖹭"]

    let i = 0; 
    let j = 0;
    for (let k = 0; k < intro.length; k++) {
        setTimeout(() => {
            document.title = currentTitle + intro[k];
        }, k * 250);
    }

    setTimeout(() => {
        setInterval(updateFavicon, 250);
    }, intro.length * 250);

    function updateFavicon() {
        let favicon = document.getElementById("icon"); 
        if (favicon) {
            favicon.href = frames[i]; 
            i = (i + 1) % frames.length; 
        }
        document.title = currentTitle +" "+ titles[j];
        j = (j + 1) % titles.length;
        //l = (l + 1) % flicker.length;
    }

}