/** Keep unfinished invitations inside the local product review. */
export function previewShare(_url: string, _target?: string): null {
  window.alert("Sharing is unavailable in this design review. No invitation has been created.");
  return null;
}

export function previewCopyLink(_url: string): Promise<void> {
  window.alert("This sample invitation is not active. No link has been copied.");
  return Promise.resolve();
}

// SR
