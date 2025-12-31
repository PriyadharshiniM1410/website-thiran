const API = "https://thiran-r3wv.onrender.com/api";

document.addEventListener("DOMContentLoaded", () => {
  const nameInput = document.getElementById("nameInput");
  const skillSelect = document.getElementById("skillSelect");
  const selectedSkillsDiv = document.getElementById("selectedSkills");
  const userResults = document.getElementById("userResults");

  let selectedSkills = [];

  // 🔹 Fetch skills
  async function fetchSkills() {
    try {
      const res = await fetch(`${API}/skills`);
      const data = await res.json();
      const skills = data.data || [];
      skills.forEach((skill) => {
        const option = document.createElement("option");
        option.value = skill.name;
        option.textContent = skill.name;
        skillSelect.appendChild(option);
      });
    } catch (err) {
      console.error("Error fetching skills:", err);
    }
  }

  // 🔹 Fetch users based on filters
  async function fetchUsers() {
    try {
      let url = `${API}/students`;
      const params = [];

      if (nameInput.value.trim())
        params.push(`name=${encodeURIComponent(nameInput.value.trim())}`);
      selectedSkills.forEach((skill) =>
        params.push(`skills=${encodeURIComponent(skill)}`),
      );

      if (params.length > 0) url += `?${params.join("&")}`;

      const res = await fetch(url);
      const data = await res.json();
      renderUsers(data.data || []);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  }

  function colorFromUsername(username) {
    const colors = [
      "#4F46E5",
      "#7C3AED",
      "#2563EB",
      "#DB2777",
      "#059669",
      "#F59E0B",
      "#10B981",
      "#EF4444",
    ];
    if (!username) return colors[0];

    let hash = 0;
    for (let i = 0; i < username.length; i++) {
      hash = username.charCodeAt(i) + ((hash << 5) - hash);
      hash |= 0; // <--- Add this line!
    }

    return colors[Math.abs(hash) % colors.length];
  }

  // 🔹 Render users
  function renderUsers(users) {
    userResults.innerHTML = "";

    if (users.length === 0) {
      userResults.innerHTML = `<p class="text-gray-500 col-span-full text-center">No users found.</p>`;
      return;
    }

    users.forEach((user) => {
      const card = document.createElement("div");
      card.className =
        "bg-white rounded-xl shadow-md p-5 flex flex-col items-center text-center transition hover:shadow-lg";

      // Avatar container (SVG + IMG)
      const avatarContainer = document.createElement("div");
      avatarContainer.className =
        "relative w-20 h-20 mb-3 rounded-full overflow-hidden flex items-center justify-center";

      const color = colorFromUsername(user.username);
      const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"
          class="absolute inset-0 w-full h-full">
          <rect width="100" height="100" rx="9999" fill="${color}"></rect>
          <text x="50" y="50" text-anchor="middle" dominant-baseline="middle"
            font-size="48" font-family="Arial, sans-serif" fill="white">
            ${user.username ? user.username[0].toUpperCase() : "U"}
          </text>
        </svg>
      `;

      avatarContainer.innerHTML = svg;

      const img = document.createElement("img");
      img.src = user.profilePicture;
      img.alt = "Profile Picture";
      img.className =
        "absolute inset-0 w-full h-full object-cover rounded-full";
      img.onerror = () => (img.style.display = "none");
      avatarContainer.appendChild(img);

      // Name
      const fullName = document.createElement("h3");
      fullName.className = "text-lg font-semibold";
      fullName.textContent = `${user.firstName} ${user.lastName}`;

      // Username
      const usernameEl = document.createElement("p");
      usernameEl.className = "text-gray-500 text-sm";
      usernameEl.textContent = `@${user.username}`;

      // Description
      const desc = document.createElement("p");
      desc.className = "text-gray-600 text-sm mt-2 line-clamp-2";
      desc.textContent = user.description || "No description available.";

      // View Profile button
      const button = document.createElement("a");
      button.href = `profile.html?username=${encodeURIComponent(user.username)}`;
      button.className =
        "mt-4 inline-block bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition";
      button.textContent = "View Profile";

      // Append elements
      card.appendChild(avatarContainer);
      card.appendChild(fullName);
      card.appendChild(usernameEl);
      card.appendChild(desc);
      card.appendChild(button);

      userResults.appendChild(card);
    });
  }

  // 🔹 Add selected skill as bubble
  skillSelect.addEventListener("change", () => {
    const selected = skillSelect.value;
    if (selected && !selectedSkills.includes(selected)) {
      selectedSkills.push(selected);
      renderSelectedSkills();
      fetchUsers();
    }
  });

  function renderSelectedSkills() {
    selectedSkillsDiv.innerHTML = "";
    selectedSkills.forEach((skill) => {
      const bubble = document.createElement("div");
      bubble.className =
        "bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm flex items-center gap-2";
      bubble.innerHTML = `${skill} <button class="text-indigo-500 hover:text-indigo-700">&times;</button>`;
      bubble.querySelector("button").addEventListener("click", () => {
        selectedSkills = selectedSkills.filter((s) => s !== skill);
        renderSelectedSkills();
        fetchUsers();
      });
      selectedSkillsDiv.appendChild(bubble);
    });
  }

  // 🔹 Search by name
  nameInput.addEventListener("input", () => {
    clearTimeout(nameInput._timeout);
    nameInput._timeout = setTimeout(fetchUsers, 400);
  });

  // 🔹 Initial load
  fetchSkills();
  fetchUsers();
});
