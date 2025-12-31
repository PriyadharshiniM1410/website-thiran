// ===============================
// API Base URL
// ===============================
const API = "https://thiran-r3wv.onrender.com/api/";

// ===============================
// Fetch user data
// ===============================
async function fetchUserData(username) {
  try {
    const [userRes, skillsRes, remarksRes, projectsRes] = await Promise.all([
      fetch(`${API}students/${username}`),
      fetch(`${API}students/${username}/skills`),
      fetch(`${API}students/${username}/remarks`),
      fetch(`${API}students/${username}/projects`),
    ]);

    const userData = (await userRes.json()).data || {};
    const skillsData = (await skillsRes.json()).data || [];
    const remarksData = (await remarksRes.json()).data || [];
    const projectsData = (await projectsRes.json()).data || [];

    renderProfile(userData, skillsData, remarksData, projectsData);
  } catch (err) {
    console.error("Error fetching user profile:", err);
  }
}

// ===============================
// Color hashing (consistent per username)
// ===============================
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
    hash |= 0;
  }

  return colors[Math.abs(hash) % colors.length];
}

// ===============================
// Generate SVG Avatar (full cover, centered letter)
// ===============================
function generateAvatar(name, username) {
  const firstLetter = (name?.trim()?.[0] || "?").toUpperCase();
  const bgColor = colorFromUsername(username || name || "default");

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="150" height="150">
      <rect width="150" height="150" rx="75" fill="${bgColor}" />
      <text
        x="50%"
        y="50%"
        font-size="72"
        fill="white"
        text-anchor="middle"
        dominant-baseline="central"
        font-family="Arial, sans-serif"
      >
        ${firstLetter}
      </text>
    </svg>
  `;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

// ===============================
// Render Profile Page
// ===============================
function renderProfile(user, skills, remarks, projects) {
  // --- Personal Info ---
  const personalSection = document.getElementById("personal-section");
  const avatar = generateAvatar(user.firstName || user.username, user.username);

  personalSection.innerHTML = `
  <div class="flex flex-col md:flex-row items-center gap-6">
    <img src="${avatar}" 
         alt="avatar"
         class="w-32 h-32 rounded-full border-2 border-black-100 object-cover shadow-md" />
    <div>
      <div class="flex items-center gap-3">
        <h2 class="text-3xl font-semibold text-gray-800">
          ${user.firstName || ""} ${user.lastName || ""}
        </h2>
        ${user.availableToWork
      ? `
              <span class="flex items-center gap-2 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium shadow-sm">
                <span class="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></span>
                Available for work
              </span>
            `
      : ""
    }
      </div>
      <p class="text-gray-500">@${user.username || ""}</p>
      <p class="text-gray-600 mt-1">${user.description || "No description available."}</p>

      ${user.email
      ? `<p class="text-gray-600 flex items-center gap-2 mt-2">
              <img src="https://cdn.jsdelivr.net/npm/heroicons@2.0.18/24/outline/envelope.svg"
                   class="w-4 h-4 text-gray-500" alt="Email"/>
              ${user.email}
            </p>`
      : ""
    }
      ${user.phoneNumber
      ? `<p class="text-gray-600 flex items-center gap-2 mt-1">
              <img src="https://cdn.jsdelivr.net/npm/heroicons@2.0.18/24/outline/phone.svg"
                   class="w-4 h-4 text-gray-500" alt="Phone"/>
              ${user.phoneNumber}
            </p>`
      : ""
    }
      ${user.linkedin
      ? `<p class="text-gray-600 flex items-center gap-2 mt-1">
              <img src="https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/linkedin.svg"
                   class="w-4 h-4 text-blue-600" alt="LinkedIn"/>
              <a href="${user.linkedin}" target="_blank" class="hover:text-blue-700 underline text-sm">
                View LinkedIn
              </a>
            </p>`
      : ""
    }
    </div>
  </div>
`;

  // --- Story ---
  const storySection = document.getElementById("story-section");
  storySection.innerHTML = `
    <div class="flex items-center gap-2 mb-4">
      <img src="https://cdn.jsdelivr.net/npm/heroicons@2.0.18/24/outline/information-circle.svg"
           class="h-5 w-5 text-green-700" alt="About Icon"/>
      <h3 class="text-xl font-semibold text-gray-800">About</h3>
    </div>
    <p class="text-gray-700 leading-relaxed">${user.story || "No story available."}</p>
  `;

  // --- Skills ---
  const skillsSection = document.getElementById("skills-section");
  skillsSection.innerHTML = `
    <div class="flex items-center gap-2 mb-4">
      <img src="https://cdn.jsdelivr.net/npm/heroicons@2.0.18/24/outline/bolt.svg"
           class="h-5 w-5 text-blue-700" alt="Skills Icon"/>
      <h3 class="text-xl font-semibold text-gray-800">Skills</h3>
    </div>
    <div class="flex flex-wrap gap-2">
      ${skills.length > 0
      ? skills
        .map(
          (s) =>
            `<span class="bg-blue-200 text-blue-800 px-3 py-1 rounded-full text-sm">${s.name}</span>`,
        )
        .join("")
      : "<p class='text-gray-500'>No skills found.</p>"
    }
    </div>
  `;

  // --- Projects ---
  const projectsSection = document.getElementById("projects-section");
  projectsSection.innerHTML = `
  <div class="flex items-center gap-2 mb-4">
    <img src="https://cdn.jsdelivr.net/npm/heroicons@2.0.18/24/outline/cog.svg"
         class="h-5 w-5 text-orange-700" alt="Projects Icon"/>
    <h3 class="text-xl font-semibold text-gray-800">Projects</h3>
  </div>
  <div class="grid md:grid-cols-2 gap-4">
    ${projects.length > 0
      ? projects
        .map(
          (p) => `
              <div class="border border-gray-200 rounded-xl p-4 bg-white/60">
                <h4 class="font-semibold text-gray-800">${p.name}</h4>
                ${p.description
              ? `<p class="text-sm text-gray-600 mt-1">${p.description}</p>`
              : ""
            }
                ${p.techStack
              ? `<p class="text-sm text-gray-500 mt-2"><strong>Tech Stack:</strong> ${p.techStack}</p>`
              : ""
            }
                ${p.developmentArea
              ? `<p class="text-sm text-gray-500 mt-1"><strong>Development Area:</strong> ${p.developmentArea}</p>`
              : ""
            }
                <div class="flex gap-4 mt-3">
                  ${p.gitHub
              ? `<a href="${p.gitHub}" target="_blank" class="text-gray-700 hover:text-black flex items-center gap-1">
<img src="https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/github.svg"
                                 class="w-4 h-4 text-gray-800" alt="GitHub Logo"/>
              <span class="text-sm">GitHub</span>                        </a>`
              : ""
            }
                  ${p.website
              ? `<a href="${p.website}" target="_blank" class="text-gray-700 hover:text-black flex items-center gap-1">
                          <img src="https://cdn.jsdelivr.net/npm/heroicons@2.0.18/24/outline/globe-alt.svg"
                               class="w-4 h-4 text-gray-600" alt="Website"/>
                          <span class="text-sm">Website</span>
                        </a>`
              : ""
            }
                </div>
              </div>
            `,
        )
        .join("")
      : "<p class='text-gray-500'>No projects found.</p>"
    }
  </div>
`;

  // --- Remarks ---
  const remarksSection = document.getElementById("remarks-section");
  remarksSection.innerHTML = `
    <div class="flex items-center gap-2 mb-4">
      <img src="https://cdn.jsdelivr.net/npm/heroicons@2.0.18/24/outline/chat-bubble-left-right.svg"
           class="h-5 w-5 text-purple-700" alt="Remarks Icon"/>
      <h3 class="text-xl font-semibold text-gray-800">Remarks</h3>
    </div>
    <div class="flex flex-col gap-4">
      ${remarks.length > 0
      ? remarks
        .map((r) => {
          const mentorAvatar = generateAvatar(
            r.mentor,
            r.mentor || "mentor",
          );
          return `
                <div class="flex items-center gap-4 border border-gray-200 rounded-xl p-4 bg-white/60">
                  <img src="${mentorAvatar}"
                       alt="${r.mentor}"
                       class="w-12 h-12 rounded-full object-cover border border-gray-300 shadow-sm" />
                  <div>
                    <h4 class="font-semibold text-gray-800">${r.mentor}</h4>
                    <p class="text-gray-600 text-sm">${r.remark}</p>
                  </div>
                </div>
              `;
        })
        .join("")
      : "<p class='text-gray-500'>No remarks yet.</p>"
    }
    </div>
  `;
}

// ===============================
// Get username from URL and render
// ===============================
const params = new URLSearchParams(window.location.search);
const username = params.get("username");
if (username) fetchUserData(username);
