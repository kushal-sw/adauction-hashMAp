// A utility to fetch users in batches and cache them to avoid rate limits

let userCache = [];
let isFetching = false;

export const getNextRandomUser = async () => {
  if (userCache.length > 0) {
    return userCache.pop();
  }

  if (isFetching) {
    // If already fetching, just wait a bit or return a fallback to avoid blocking
    return null;
  }

  isFetching = true;
  try {
    // Fetch 20 users at once
    const res = await fetch("https://randomuser.me/api/?results=20&inc=name,location,dob,gender,timezone");
    const data = await res.json();
    if (data.results && data.results.length > 0) {
      userCache = data.results;
      isFetching = false;
      return userCache.pop();
    }
  } catch (error) {
    console.error("Failed to fetch random users:", error);
  }
  
  isFetching = false;
  return null;
};
