"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { toast } from "sonner";
import {
  initialProducts,
  initialOrders,
  changeQuantity,
  type Product,
  type DemoOrder,
} from "./catalog";
import { initialHeroSlides, initialPages, type HeroSlide, type CmsPage } from "./cms";

export type DemoProfile = {
  name: string;
  email: string;
  phone: string;
};

export type ProductQuestion = {
  id: string;
  productId: string;
  author: string;
  question: string;
  askedAt: string;
  answer?: string;
  answeredBy?: string;
};

export type SavedAddress = {
  id: number;
  label: string;
  name: string;
  phone: string;
  address: string;
  province?: string;
  municipality?: string;
  district?: string;
  tole?: string;
  street?: string;
  latitude?: number;
  longitude?: number;
};

export type SavedPaymentMethod = {
  id: string;
  type: "cod" | "esewa" | "khalti" | "card";
  label: string;
  detail: string;
  isDefault: boolean;
};

export type ProductReview = {
  id: string;
  productId: string;
  productName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

const initialPaymentMethods: SavedPaymentMethod[] = [
  {
    id: "pm-cod",
    type: "cod",
    label: "Cash on Delivery",
    detail: "Pay at your doorstep when your order arrives",
    isDefault: true,
  },
];

const initialProfile: DemoProfile = {
  name: "Abishek Stha",
  email: "abishek.stha@example.com",
  phone: "9841234567",
};

const initialAddresses: SavedAddress[] = [
  {
    id: 1,
    label: "Home",
    name: "Abishek Stha",
    phone: "9841234567",
    address: "House 24, Lazimpat Road, Kathmandu",
    province: "Bagmati Province",
    municipality: "Kathmandu Metropolitan City",
    district: "Kathmandu",
    tole: "Lazimpat",
    street: "House 24, Lazimpat Road",
  },
];

type Store = {
  products: Product[];
  setProducts: Dispatch<SetStateAction<Product[]>>;
  cart: Record<string, number>;
  add: (id: string, amount?: number) => void;
  clearCart: () => void;
  favorites: string[];
  favorite: (id: string) => void;
  orders: DemoOrder[];
  setOrders: Dispatch<SetStateAction<DemoOrder[]>>;
  heroSlides: HeroSlide[];
  setHeroSlides: Dispatch<SetStateAction<HeroSlide[]>>;
  pages: CmsPage[];
  setPages: Dispatch<SetStateAction<CmsPage[]>>;
  profile: DemoProfile;
  setProfile: Dispatch<SetStateAction<DemoProfile>>;
  addresses: SavedAddress[];
  setAddresses: Dispatch<SetStateAction<SavedAddress[]>>;
  paymentMethods: SavedPaymentMethod[];
  setPaymentMethods: Dispatch<SetStateAction<SavedPaymentMethod[]>>;
  reviews: ProductReview[];
  setReviews: Dispatch<SetStateAction<ProductReview[]>>;
  productQuestions: ProductQuestion[];
  setProductQuestions: Dispatch<SetStateAction<ProductQuestion[]>>;
  location: string;
  setLocation: (v: string) => void;
  role: string;
  setRole: (v: string) => void;
  points: number;
  setPoints: Dispatch<SetStateAction<number>>;
  isLoggedIn: boolean;
  setIsLoggedIn: Dispatch<SetStateAction<boolean>>;
};

const Context = createContext<Store | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState(initialProducts);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [orders, setOrders] = useState(initialOrders);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(initialHeroSlides);
  const [pages, setPages] = useState<CmsPage[]>(initialPages);
  const [profile, setProfile] = useState<DemoProfile>(initialProfile);
  const [addresses, setAddresses] = useState<SavedAddress[]>(initialAddresses);
  const [paymentMethods, setPaymentMethods] =
    useState<SavedPaymentMethod[]>(initialPaymentMethods);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [productQuestions, setProductQuestions] = useState<ProductQuestion[]>([]);
  const [location, setLocation] = useState("Kathmandu");
  const [role, setRole] = useState("Customer");
  const [points, setPoints] = useState(1250);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("dovan-demo-v1");
      if (saved) {
        const v = JSON.parse(saved);
        if (v.cart) setCart(v.cart);
        if (Array.isArray(v.favorites)) setFavorites(v.favorites);
        if (Array.isArray(v.orders)) setOrders(v.orders);
        if (Array.isArray(v.products)) setProducts(v.products);
        if (Array.isArray(v.heroSlides) && v.heroSlides.length > 0) setHeroSlides(v.heroSlides);
        if (Array.isArray(v.pages)) setPages(v.pages);
        if (v.profile && typeof v.profile.name === "string") setProfile(v.profile);
        if (Array.isArray(v.addresses)) setAddresses(v.addresses);
        if (Array.isArray(v.paymentMethods) && v.paymentMethods.length > 0) {
          setPaymentMethods(v.paymentMethods);
        }
        if (Array.isArray(v.reviews)) setReviews(v.reviews);
        if (Array.isArray(v.productQuestions)) setProductQuestions(v.productQuestions);
        if (v.location) setLocation(v.location);
        if (typeof v.points === "number") setPoints(v.points);
        if (typeof v.isLoggedIn === "boolean") setIsLoggedIn(v.isLoggedIn);
      }
    } catch {
      /* Invalid saved demo state is safely replaced. */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      try {
        window.localStorage?.setItem?.(
          "dovan-demo-v1",
          JSON.stringify({
            cart,
            favorites,
            orders,
            products,
            heroSlides,
            pages,
            profile,
            addresses,
            paymentMethods,
            reviews,
            productQuestions,
            location,
            points,
            isLoggedIn,
          }),
        );
      } catch {
        /* Storage may be unavailable in restricted browsing contexts. */
      }
    }
  }, [
    ready,
    cart,
    favorites,
    orders,
    products,
    heroSlides,
    pages,
    profile,
    addresses,
    paymentMethods,
    reviews,
    productQuestions,
    location,
    points,
    isLoggedIn,
  ]);

  const add = (id: string, amount = 1) => {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    setCart((old) => changeQuantity(old, id, amount, product.stock));
    if (amount > 0) toast.success(`${product.name} added to cart`);
  };

  const favorite = (id: string) =>
    setFavorites((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]));

  return (
    <Context.Provider
      value={{
        products,
        setProducts,
        cart,
        add,
        clearCart: () => setCart({}),
        favorites,
        favorite,
        orders,
        setOrders,
        heroSlides,
        setHeroSlides,
        pages,
        setPages,
        profile,
        setProfile,
        addresses,
        setAddresses,
        paymentMethods,
        setPaymentMethods,
        reviews,
        setReviews,
        productQuestions,
        setProductQuestions,
        location,
        setLocation,
        role,
        setRole,
        points,
        setPoints,
        isLoggedIn,
        setIsLoggedIn,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useDemo() {
  const context = useContext(Context);
  if (!context) throw new Error("DemoProvider is required");
  return context;
}
