export type LinkItem = {
    text: string,
    href: string,
}

export type CardType = {
    tag: string,
    title: string,
    contents: (string | LinkItem)[],
    imagePath?: string,
    imageCaption?: string,
}

export type PortfolioType = {
    title: string,
    copyright: string,
    contents: CardType[],
}