/** Focuses the first field marked invalid once React has drawn the error. */
function focusInvalid(form: HTMLFormElement) {
  requestAnimationFrame(() =>
    form.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"] input')?.focus(),
  );
}

export { focusInvalid };
