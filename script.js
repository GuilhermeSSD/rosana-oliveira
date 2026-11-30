// 1. Menu de navegação no celular.
const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');

function closeMenu() {
  navigation.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
  menu.textContent = 'Menu';
}

menu.addEventListener('click', function () {
  const isOpen = navigation.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(isOpen));
  menu.textContent = isOpen ? 'Fechar menu' : 'Menu';
});

navigation.querySelectorAll('a').forEach(function (link) {
  link.addEventListener('click', closeMenu);
});

document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape') closeMenu();
});

document.documentElement.classList.add('js');

// 2. Dados oficiais. Os canais também estão no HTML para funcionar sem JS.
const config = window.SITE_CONFIG || {
  whatsapp: '5511974797867',
  instagram: 'https://www.instagram.com/adv.rosanaoliveira/',
  linkedin: 'https://www.linkedin.com/in/rosana-o-6bb16b155/',
  address: 'Av. Brigadeiro Faria Lima, 3144, sala/escritório 32, Jardim Paulistano, São Paulo - SP, 01451-000',
  oab: 'OAB/UF — a informar'
};
const phone = String(config.whatsapp || '').replace(/\D/g, '');
const contactLinks = document.querySelector('#contact-links');
const socials = document.querySelector('#socials');

document.querySelector('#year').textContent = new Date().getFullYear();
document.querySelector('#oab').textContent = config.oab || '';

function createLink(text, href) {
  const link = document.createElement('a');
  link.textContent = text;
  link.href = href;

  if (href.startsWith('https://')) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }

  return link;
}

function addContact(label, text, href) {
  const link = createLink(text, href);
  const caption = document.createElement('span');
  caption.textContent = label;
  link.prepend(caption);
  contactLinks.append(link);
}

contactLinks.replaceChildren();

if (phone) {
  const phoneLabel = phone === '5511974797867' ? '+55 11 97479-7867' : '+' + phone;
  addContact('WhatsApp', phoneLabel, 'https://wa.me/' + phone);
}

if (config.email) {
  addContact('E-mail', config.email, 'mailto:' + config.email);
}

if (config.address) {
  const address = document.createElement('p');
  address.textContent = config.address;
  contactLinks.append(address);
}

socials.replaceChildren();

function addSocial(url, label) {
  if (!url) return;

  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.protocol === 'https:') {
      socials.append(createLink(label, parsedUrl.href));
    }
  } catch {
    // Um endereço inválido não é exibido.
  }
}

addSocial(config.instagram, 'Instagram @adv.rosanaoliveira');
addSocial(config.linkedin, 'LinkedIn');
document.querySelector('#contact-pending').hidden = Boolean(phone || config.email);

// 3. Os links dos cards preenchem o assunto do formulário.
const subject = document.querySelector('#subject');

document.querySelectorAll('[data-subject]').forEach(function (link) {
  link.addEventListener('click', function () {
    subject.value = link.dataset.subject;
    document.querySelector('#form-status').replaceChildren();
  });
});

// 4. O formulário prepara a mensagem. O visitante confirma o envio no aplicativo.
const form = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');

form.addEventListener('input', function () {
  status.replaceChildren();
});

form.addEventListener('submit', function (event) {
  event.preventDefault();
  if (!form.reportValidity()) return;

  status.replaceChildren();

  if (!phone && !config.email) {
    status.textContent = 'Os canais oficiais ainda não estão configurados. Nenhuma mensagem foi enviada.';
    return;
  }

  const data = new FormData(form);
  const message = `Olá, gostaria de solicitar um atendimento.\n\nNome: ${data.get('name')}\nE-mail: ${data.get('email')}\nAssunto: ${data.get('subject')}\n\n${data.get('message')}`;
  let href;
  let label;

  if (phone) {
    href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);
    label = 'Abrir solicitação no WhatsApp';
  } else {
    href = 'mailto:' + config.email + '?subject=' + encodeURIComponent('Solicitação de atendimento — ' + data.get('subject')) + '&body=' + encodeURIComponent(message);
    label = 'Abrir solicitação no e-mail';
  }

  status.append('Abrindo sua solicitação. Se não abrir automaticamente, use o link abaixo.', createLink(label, href));
  window.location.assign(href);
});

// O envio fica disponível somente depois de o comportamento seguro ser registrado.
document.querySelector('#submit-contact').disabled = false;

// 5. Aviso de privacidade, usando o diálogo nativo do HTML.
const privacy = document.querySelector('#privacy');

document.querySelectorAll('.privacy-open').forEach(function (button) {
  button.hidden = false;
  button.addEventListener('click', function () {
    privacy.showModal();
  });
});

document.querySelector('.dialog-close').addEventListener('click', function () {
  privacy.close();
});

privacy.addEventListener('click', function (event) {
  if (event.target !== privacy) return;

  const bounds = privacy.getBoundingClientRect();
  const outside = event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom;
  if (outside) privacy.close();
});
