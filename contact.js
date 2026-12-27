// "Copy address": copies the email address, or selects it if the browser won't allow copying.
document.querySelectorAll('.copy').forEach(button => {
  const address = button.parentElement.querySelector('.address');
  const label = button.textContent;
  let timer;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address.textContent);
      button.textContent = 'Copied';
    } catch {
      getSelection().selectAllChildren(address);
      button.textContent = 'Selected, now copy it';
    }
    clearTimeout(timer);
    timer = setTimeout(() => { button.textContent = label; }, 2500);
  });
});
