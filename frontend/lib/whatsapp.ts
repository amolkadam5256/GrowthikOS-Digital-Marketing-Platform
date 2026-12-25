/** The API names a problem with one word. These are the sentences people read. */
const problems: Record<string, string> = {
  token: "Meta no longer accepts this connection. Connect the number again in Settings.",
  permission: "The connection has no permission for this. Connect the number again in Settings.",
  restricted: "Meta has limited this WhatsApp account. Open WhatsApp Manager to see why.",
  payment: "Meta could not take a payment. Check the card in WhatsApp Manager.",
  register: "This number is not registered yet. Enter the PIN in Settings.",
  spam_limit: "Meta stopped this number for a while, because too many people blocked or reported it.",
  template: "Meta could not use this template. Press Sync on the templates screen, then try again.",
  template_paused: "Meta paused this template, because many people did not like it.",
  unreachable: "This number is not on WhatsApp, or cannot get this message.",
  window: "More than 24 hours have passed since this person wrote. Send an approved template instead.",
  too_many_offers: "WhatsApp held this back, because this person got many offers from businesses lately.",
  stopped: "This person asked to get no more offers.",
  experiment: "WhatsApp did not deliver this because of a test by Meta.",
  busy: "WhatsApp is busy. Please try again later.",
  refused: "Meta did not accept this. Please check the details and try again.",
  no_answer: "Meta did not answer, so we do not know if it arrived. We never send it twice by ourselves.",
  not_connected: "Connect your WhatsApp number in Settings first.",
  many_failed: "Many of the first messages failed. Check your contact list before you go on.",
  no_template: "Choose an approved template first.",
  no_group: "The group of this broadcast was deleted. Make a new broadcast.",
  not_approved: "Meta has not approved this template yet.",
  needs_code: "Templates for login codes cannot be sent from here.",
  needs_file: "Templates with a photo, video or file cannot be sent from here yet.",
  needs_button: "Templates with this kind of button cannot be sent from here yet.",
  needs_more: "This kind of template cannot be sent from here yet.",
  plan: "Your plan has too few messages left this month.",
  nobody: "Nobody on this list agreed to get messages.",
};

export const problemText = (word: string | null | undefined) => (word ? problems[word] ?? problems.refused : null);

export const templateStatus: Record<string, string> = {
  DRAFT: "Draft",
  PENDING: "Meta is checking",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  PAUSED: "Paused by Meta",
  DISABLED: "Turned off by Meta",
  ARCHIVED: "Archived",
  DELETED: "Deleted at Meta",
};

export const broadcastStatus: Record<string, string> = {
  DRAFT: "Draft",
  SCHEDULED: "Planned",
  SENDING: "Sending",
  PAUSED: "Paused",
  SENT: "Sent",
  CANCELLED: "Stopped",
  FAILED: "Not sent",
};

export const messageStatus: Record<string, string> = {
  QUEUED: "Waiting",
  PENDING: "Waiting",
  SENDING: "Sending",
  SENT: "Sent",
  DELIVERED: "Delivered",
  READ: "Read",
  FAILED: "Not sent",
  CANCELLED: "Stopped",
  SKIPPED: "Stopped",
};

/** What stands in the chat for things that are not text. Files themselves cannot be opened here yet. */
export const messageKind: Record<string, string> = {
  IMAGE: "Photo received",
  VIDEO: "Video received",
  AUDIO: "Voice message received",
  DOCUMENT: "File received",
  STICKER: "Sticker received",
  LOCATION: "Location received",
  CONTACTS: "Contact card received",
  UNSUPPORTED: "This kind of message cannot be shown here",
};

export const templateLanguages = [
  { value: "en", label: "English" },
  { value: "hi", label: "Hindi" },
  { value: "mr", label: "Marathi" },
  { value: "gu", label: "Gujarati" },
  { value: "bn", label: "Bengali" },
  { value: "pa", label: "Punjabi" },
  { value: "ta", label: "Tamil" },
  { value: "te", label: "Telugu" },
  { value: "kn", label: "Kannada" },
  { value: "ml", label: "Malayalam" },
  { value: "ur", label: "Urdu" },
];
