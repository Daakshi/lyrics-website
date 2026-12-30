/**
 * Sends a request that only the admin may make. Tells the user when it fails and
 * resolves to whether it succeeded, so forms can stay open with what was typed.
 */
export async function adminFetch(url, options) {
  try {
    const res = await fetch(url, options);
    if (res.status === 401) {
      localStorage.removeItem("admin");
      alert("Your sign-in has expired. Sign in again in a new tab, then come back here and retry.");
      return false;
    }
    const data = await res.json();
    if (!data.success) throw new Error(data.message);
    return true;
  } catch (err) {
    console.error(err);
    alert("Something went wrong. Please try again.");
    return false;
  }
}
