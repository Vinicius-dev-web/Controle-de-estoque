const inputImagem = document.getElementById('produto-imagem-input');
const uploadArea = document.getElementById('upload-area');
const previewImg = document.getElementById('preview-img');
const uploadText = uploadArea.querySelector('span');

// Quando clicar na área, dispara o input file
uploadArea.addEventListener('click', () => {
  inputImagem.click();
});

// Quando uma imagem for selecionada
inputImagem.addEventListener('change', () => {
  const arquivo = inputImagem.files[0];
  if (arquivo) {
    const leitor = new FileReader();
    leitor.onload = () => {
      previewImg.src = leitor.result;
      previewImg.style.display = 'block';
      uploadText.style.display = 'none';
      uploadArea.style.border = 'none';
    };
    leitor.readAsDataURL(arquivo);
  } else {
    // Se o usuário cancelar a seleção
    previewImg.style.display = 'none';
    uploadText.style.display = 'block';
    uploadArea.style.border = '2px dashed #888';
  }
});
