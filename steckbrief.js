(function () {
  const profileCard = document.querySelector('#profile-card');

  function createElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function renderInfoList(items) {
    const list = createElement('ul', 'info-list');
    items.forEach((item) => {
      const entry = createElement('li');
      entry.append(createElement('strong', '', `${item.label}:`), ` ${item.value}`);
      list.append(entry);
    });
    return list;
  }

  function renderDetailCard(section, className) {
    const card = createElement('div', `card-box${className ? ` ${className}` : ''}`);
    card.append(createElement('div', 'section-title', section.title));

    section.items.forEach((item) => {
      card.append(createElement('strong', '', `${item.label}:`));
      card.append(createElement('p', '', item.value));
    });

    return card;
  }

  function renderProfile(profile) {
    document.title = profile.title;

    const header = createElement('div', 'header');
    const headerLeft = createElement('div', 'header-left');
    const heading = createElement('h1', '', profile.name);
    const basicInfo = createElement('div', 'basic-info');

    profile.basicInfo.forEach((item) => {
      basicInfo.append(
        createElement('span', 'label', `${item.label}:`),
        createElement('span', '', item.value)
      );
    });

    headerLeft.append(heading, basicInfo);

    const headerRight = createElement('div', 'header-right');
    const illustration = createElement('div', 'header-illustration', profile.illustration);
    const image = createElement('img', 'profile-image-placeholder');
    image.src = profile.photo.src;
    image.alt = profile.photo.alt;
    image.onerror = function () {
      this.onerror = null;
      this.src = profile.photo.fallback;
    };
    headerRight.append(illustration, image);
    header.append(headerLeft, headerRight);

    const contentGrid = createElement('div', 'content-grid');
    const leftColumn = createElement('div', 'left-col');
    leftColumn.append(
      createElement('div', 'section-title', profile.about.title),
      renderInfoList(profile.about.items),
      renderDetailCard(profile.dating, 'card-pink')
    );

    const rightColumn = createElement('div', 'right-col');
    const favorites = createElement('div', 'favorites-box');
    favorites.append(
      createElement('div', 'section-title', profile.favorites.title),
      renderInfoList(profile.favorites.items)
    );
    rightColumn.append(favorites, renderDetailCard(profile.funFacts, 'card-grey'));
    contentGrid.append(leftColumn, rightColumn);

    const buttonContainer = createElement('div', 'wish-button-container');
    const button = createElement('button', 'wish-button', profile.wishButton);
    button.type = 'button';
    button.addEventListener('click', () => window.triggerShootingStar());
    buttonContainer.append(button);

    profileCard.replaceChildren(header, contentGrid, buttonContainer);
  }

  async function loadProfile() {
    try {
      const response = await fetch('steckbrief.json');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      renderProfile(await response.json());
    } catch (error) {
      profileCard.textContent = 'Der Steckbrief konnte nicht geladen werden.';
      console.error('Unable to load steckbrief.json', error);
    }
  }

  if (profileCard) loadProfile();
})();
