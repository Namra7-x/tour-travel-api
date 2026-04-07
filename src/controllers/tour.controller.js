import prisma from "../utils/prisma.js";
import AppError from "../utils/AppError.js";
import { parsePagination, requireNumber } from "../utils/validators.js";
import { serializePrisma } from "../utils/serializer.js";
import { tourDetailInclude, tourListSelect } from "../utils/selects.js";

const buildTourWhere = (query) => {
  const where = {};

  const location = typeof query.location === "string" ? query.location.trim() : "";
  const country = typeof query.country === "string" ? query.country.trim() : "";
  const category = typeof query.category === "string" ? query.category.trim() : "";
  const search = typeof query.search === "string" ? query.search.trim() : "";

  if (location) {
    where.location = {
      contains: location,
      mode: "insensitive",
    };
  }

  if (country) {
    where.country = {
      contains: country,
      mode: "insensitive",
    };
  }

  if (category) {
    where.category = {
      contains: category,
      mode: "insensitive",
    };
  }

  const minPrice =
    query.minPrice !== undefined && query.minPrice !== ""
      ? requireNumber(query.minPrice, "minPrice", { min: 0 })
      : undefined;
  const maxPrice =
    query.maxPrice !== undefined && query.maxPrice !== ""
      ? requireNumber(query.maxPrice, "maxPrice", { min: 0 })
      : undefined;

  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceRange = {};

    if (minPrice !== undefined) {
      priceRange.gte = minPrice;
    }

    if (maxPrice !== undefined) {
      priceRange.lte = maxPrice;
    }

    where.AND = [
      {
        OR: [
          {
            discountPrice: {
              not: null,
              ...priceRange,
            },
          },
          {
            AND: [{ discountPrice: null }, { price: priceRange }],
          },
        ],
      },
    ];
  }

  if (search) {
    const searchClause = {
      OR: [
        { title: { contains: search, mode: "insensitive" } },
        { location: { contains: search, mode: "insensitive" } },
        { country: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ],
    };

    if (where.AND) {
      where.AND.push(searchClause);
    } else {
      where.AND = [searchClause];
    }
  }

  return where;
};

const calculatePaginationMeta = (total, page, limit) => ({
  page,
  limit,
  total,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});

export const getTours = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 10,
      maxLimit: 50,
    });
    const where = buildTourWhere(req.query);

    const [total, tours] = await prisma.$transaction([
      prisma.tour.count({ where }),
      prisma.tour.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
        select: tourListSelect,
      }),
    ]);

    res.status(200).json({
      status: "success",
      data: serializePrisma(tours),
      meta: calculatePaginationMeta(total, page, limit),
    });
  } catch (error) {
    next(error);
  }
};

export const getTourById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const tour = await prisma.tour.findUnique({
      where: { id },
      include: tourDetailInclude,
    });

    if (!tour) {
      throw new AppError("Tour not found", 404);
    }

    res.status(200).json({
      status: "success",
      data: serializePrisma(tour),
    });
  } catch (error) {
    next(error);
  }
};
