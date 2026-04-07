export const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
};

export const tourListSelect = {
  id: true,
  title: true,
  location: true,
  country: true,
  price: true,
  discountPrice: true,
  duration: true,
  maxGroupSize: true,
  rating: true,
  totalReviews: true,
  description: true,
  category: true,
  createdAt: true,
  images: {
    take: 1,
    orderBy: {
      createdAt: "asc",
    },
    select: {
      id: true,
      url: true,
      createdAt: true,
    },
  },
};

export const tourDetailInclude = {
  images: {
    orderBy: {
      createdAt: "asc",
    },
    select: {
      id: true,
      url: true,
      createdAt: true,
    },
  },
  itinerary: {
    orderBy: {
      dayNumber: "asc",
    },
    select: {
      id: true,
      dayNumber: true,
      title: true,
      description: true,
      createdAt: true,
    },
  },
};

export const wishlistInclude = {
  tour: {
    select: tourListSelect,
  },
};

export const bookingInclude = {
  tour: {
    select: tourListSelect,
  },
};

export const reviewInclude = {
  user: {
    select: safeUserSelect,
  },
};
