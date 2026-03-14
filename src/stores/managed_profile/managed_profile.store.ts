import { BaseStore } from "../base.store";
import { PREF_KEYS } from "../../constant/PreferenceKeys";
import type { UserRole } from "../../constant/UserRoleTypes";

interface ManagedProfileState {
  isManageMode: boolean;
  managedProfileId: string | null;
  managedProfileType: UserRole | null;
  managedProfileUsername: string | null;
}

class ManagedProfileStore extends BaseStore<ManagedProfileState> {
  constructor() {
    super({
      isManageMode: false,
      managedProfileId: null,
      managedProfileType: null,
      managedProfileUsername: null,
    });

    // Load from localStorage on initialization
    this.loadFromStorage();
  }

  /**
   * Enter manage mode for a specific celebrity profile
   */
  enterManageMode(profileId: string, profileType: UserRole, username: string) {
    this.set({
      isManageMode: true,
      managedProfileId: profileId,
      managedProfileType: profileType,
      managedProfileUsername: username,
    });

    // Persist to localStorage
    this.saveToStorage();
  }

  /**
   * Exit manage mode and clear managed profile data
   */
  exitManageMode() {
    this.set({
      isManageMode: false,
      managedProfileId: null,
      managedProfileType: null,
      managedProfileUsername: null,
    });

    // Clear from localStorage
    this.clearStorage();
  }

  /**
   * Get managed profile headers for API requests
   */
  getManagedProfileHeaders(): Record<string, string> | null {
    const state = this.get();

    if (
      !state.isManageMode ||
      !state.managedProfileId ||
      !state.managedProfileType
    ) {
      return null;
    }

    return {
      "x-managed-profile-id": state.managedProfileId,
      "x-managed-profile-type": state.managedProfileType,
    };
  }

  /**
   * Save state to localStorage
   */
  private saveToStorage() {
    const state = this.get();
    localStorage.setItem(
      PREF_KEYS.managedProfileId,
      state.managedProfileId || "",
    );
    localStorage.setItem(
      PREF_KEYS.managedProfileType,
      state.managedProfileType || "",
    );
    localStorage.setItem(
      PREF_KEYS.managedProfileUsername,
      state.managedProfileUsername || "",
    );
    localStorage.setItem(
      PREF_KEYS.isManageMode,
      state.isManageMode ? "true" : "false",
    );
  }

  /**
   * Load state from localStorage
   */
  private loadFromStorage() {
    const isManageMode =
      localStorage.getItem(PREF_KEYS.isManageMode) === "true";
    const managedProfileId = localStorage.getItem(PREF_KEYS.managedProfileId);
    const managedProfileType = localStorage.getItem(
      PREF_KEYS.managedProfileType,
    ) as UserRole | null;
    const managedProfileUsername = localStorage.getItem(
      PREF_KEYS.managedProfileUsername,
    );

    if (
      isManageMode &&
      managedProfileId &&
      managedProfileType &&
      managedProfileUsername
    ) {
      this.set({
        isManageMode,
        managedProfileId,
        managedProfileType,
        managedProfileUsername,
      });
    }
  }

  /**
   * Clear state from localStorage
   */
  private clearStorage() {
    localStorage.removeItem(PREF_KEYS.managedProfileId);
    localStorage.removeItem(PREF_KEYS.managedProfileType);
    localStorage.removeItem(PREF_KEYS.managedProfileUsername);
    localStorage.removeItem(PREF_KEYS.isManageMode);
  }
}

const managedProfileProvider = new ManagedProfileStore();
export default managedProfileProvider;
