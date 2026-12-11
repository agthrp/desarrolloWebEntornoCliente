export function sincronizar() {
localStorage.setItem('tweets', JSON.stringify(tweets));
}