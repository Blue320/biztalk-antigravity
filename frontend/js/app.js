/**
 * BizTalk Converter — Client Logic (Tailwind Edition)
 */

document.addEventListener("DOMContentLoaded", () => {
  // DOM Elements
  const inputText = document.getElementById("inputText");
  const charCount = document.getElementById("charCount");
  const outputText = document.getElementById("outputText");
  const statusBadge = document.getElementById("statusBadge");
  const loadingOverlay = document.getElementById("loadingOverlay");
  const convertBtn = document.getElementById("convertBtn");
  const copyBtn = document.getElementById("copyBtn");
  const copyBtnText = document.getElementById("copyBtnText");
  const guideText = document.getElementById("guideText");
  const audienceCards = document.querySelectorAll(".audience-card");
  const toast = document.getElementById("toastNotification");
  const toastText = document.getElementById("toastText");

  // State Variables
  let selectedTarget = "boss"; // Default target
  let isConverting = false;

  // Target Tone Guidelines Map
  const TARGET_GUIDES = {
    boss: "격식 있는 경어체로 공손하고 간결하게 변환합니다.",
    colleague: "정중하되 협조적인 업무 어조로 변환합니다.",
    client: "친절하고 신뢰감을 주는 서비스 어조로 변환합니다.",
    team: "간결하고 실무적인 어조로 변환합니다."
  };

  // Tailwind Class Constants for Audience Cards
  const ACTIVE_CLASSES = ["border-indigo-500/80", "bg-indigo-950/40", "text-white", "ring-2", "ring-indigo-500/50", "shadow-lg", "shadow-indigo-500/10"];
  const INACTIVE_CLASSES = ["border-slate-800", "bg-slate-950/50", "text-slate-400", "hover:border-slate-700", "hover:bg-slate-800/50", "hover:text-slate-200"];

  // 1. Text Input Character Count Handler
  inputText.addEventListener("input", () => {
    const length = inputText.value.length;
    charCount.textContent = `${length.toLocaleString()} 자`;
  });

  // 2. Audience Selection Card Click Handler
  audienceCards.forEach((card) => {
    card.addEventListener("click", () => {
      if (isConverting) return;

      // Deactivate all cards
      audienceCards.forEach((c) => {
        c.classList.remove("active", ...ACTIVE_CLASSES);
        c.classList.add(...INACTIVE_CLASSES);
        
        // Code tag color reset
        const codeTag = c.querySelector(".font-mono");
        if (codeTag) {
          codeTag.classList.remove("text-indigo-400");
          codeTag.classList.add("text-slate-500");
        }
      });
      
      // Activate clicked card
      card.classList.remove(...INACTIVE_CLASSES);
      card.classList.add("active", ...ACTIVE_CLASSES);
      
      const activeCodeTag = card.querySelector(".font-mono");
      if (activeCodeTag) {
        activeCodeTag.classList.remove("text-slate-500");
        activeCodeTag.classList.add("text-indigo-400");
      }
      
      // Update selected target state
      selectedTarget = card.dataset.target;
      
      // Update Tone Guide text
      if (TARGET_GUIDES[selectedTarget]) {
        guideText.textContent = TARGET_GUIDES[selectedTarget];
      }
    });
  });

  // 3. Convert Tone Handler
  async function convertTone() {
    const text = inputText.value.trim();

    if (!text) {
      showToast("변환할 원문 메시지를 입력해 주세요.", true);
      inputText.focus();
      return;
    }

    if (!selectedTarget) {
      showToast("수신 대상을 선택해 주세요.", true);
      return;
    }

    setLoadingState(true);

    try {
      const response = await fetch("/api/convert", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text: text,
          target_audience: selectedTarget
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "LLM 변환 중 오류가 발생했습니다.");
      }

      const data = await response.json();

      // Set Output Result
      outputText.value = data.converted_text || "";
      
      // Enable Copy Button & Update Status
      copyBtn.disabled = false;
      setStatusBadge("완료됨", "success");
      showToast("비즈니스 말투로 성공적으로 변환되었습니다!");

    } catch (error) {
      console.error("Convert API Error:", error);
      showToast(error.message || "변환에 실패했습니다. 잠시 후 다시 시도해 주세요.", true);
      setStatusBadge("오류 발생", "error");
    } finally {
      setLoadingState(false);
    }
  }

  // 4. Loading State Toggle Function
  function setLoadingState(loading) {
    isConverting = loading;
    convertBtn.disabled = loading;
    
    if (loading) {
      loadingOverlay.classList.remove("hidden");
      setStatusBadge("변환 중...", "converting");
    } else {
      loadingOverlay.classList.add("hidden");
    }
  }

  // Status Badge UI Updater
  function setStatusBadge(text, type) {
    statusBadge.textContent = text;
    statusBadge.className = "text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border transition-all ";
    
    if (type === "converting") {
      statusBadge.className += "bg-indigo-950/80 text-indigo-300 border-indigo-500/50 animate-pulse";
    } else if (type === "success") {
      statusBadge.className += "bg-emerald-950/80 text-emerald-300 border-emerald-500/50";
    } else if (type === "error") {
      statusBadge.className += "bg-rose-950/80 text-rose-300 border-rose-500/50";
    } else {
      statusBadge.className += "bg-slate-800 text-slate-400 border-slate-700";
    }
  }

  // 5. Copy Result Handler
  async function copyResult() {
    const textToCopy = outputText.value.trim();
    if (!textToCopy) return;

    try {
      await navigator.clipboard.writeText(textToCopy);
      
      // UI Feedback for Copy Success
      copyBtnText.textContent = "복사 완료!";
      showToast("클립보드에 변환 결과가 복사되었습니다.");
      
      setTimeout(() => {
        copyBtnText.textContent = "결과 복사하기";
      }, 2000);
    } catch (err) {
      console.error("Copy Error:", err);
      outputText.select();
      document.execCommand("copy");
      showToast("클립보드에 변환 결과가 복사되었습니다.");
    }
  }

  // 6. Toast Notification Popup Helper
  let toastTimer = null;
  function showToast(message, isError = false) {
    toastText.textContent = message;
    
    if (isError) {
      toast.classList.remove("border-emerald-500/80", "shadow-emerald-900/30");
      toast.classList.add("border-rose-500/80", "shadow-rose-900/30");
    } else {
      toast.classList.remove("border-rose-500/80", "shadow-rose-900/30");
      toast.classList.add("border-emerald-500/80", "shadow-emerald-900/30");
    }

    toast.classList.remove("hidden");

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add("hidden");
    }, 3000);
  }

  // Event Listeners Binding
  convertBtn.addEventListener("click", convertTone);
  copyBtn.addEventListener("click", copyResult);
});
