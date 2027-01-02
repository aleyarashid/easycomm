-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jan 02, 2027 at 07:43 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `laravel`
--

-- --------------------------------------------------------

--
-- Table structure for table `billings`
--

CREATE TABLE `billings` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `order_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `mobile` varchar(255) NOT NULL,
  `company` varchar(255) DEFAULT NULL,
  `country_id` bigint(20) UNSIGNED DEFAULT NULL,
  `city_id` bigint(20) UNSIGNED DEFAULT NULL,
  `address` varchar(255) NOT NULL,
  `zip` varchar(255) DEFAULT NULL,
  `notes` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `carts`
--

CREATE TABLE `carts` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `product_id` bigint(20) UNSIGNED NOT NULL,
  `color_id` bigint(20) UNSIGNED NOT NULL,
  `size_id` bigint(20) UNSIGNED NOT NULL,
  `quantity` int(10) UNSIGNED NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `category_name` varchar(255) NOT NULL,
  `category_image` varchar(255) DEFAULT NULL,
  `remarks` text DEFAULT NULL,
  `accent` varchar(20) NOT NULL DEFAULT '#1e3a5f',
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `category_name`, `category_image`, `remarks`, `accent`, `deleted_at`, `created_at`, `updated_at`) VALUES
(2, 'Healthy Food', 'categories/healthy-food-80351.png', 'Differrent types of food', '#0f766e', '2027-01-02 09:00:42', '2026-12-22 09:56:08', '2027-01-02 09:00:42'),
(3, 'Electronics', 'categories/electronics-23385.png', 'TV, Radio, PC ETC', '#334155', '2027-01-02 09:00:38', '2026-12-22 09:56:08', '2027-01-02 09:00:38'),
(4, 'Accessories', 'categories/accessories-22378.png', 'Differrent type', '#9a3412', '2027-01-02 09:00:36', '2026-12-22 09:56:08', '2027-01-02 09:00:36'),
(5, 'Furniture', 'categories/furniture-84320.png', 'Sofa, Almirah', '#1e3a5f', '2027-01-02 09:00:41', '2026-12-22 11:59:58', '2027-01-02 09:00:41'),
(6, 'Home Aplliances', 'categories/home-aplliances-39094.png', 'Fridge, Washing Machine, Blender', '#1e3a5f', '2027-01-02 09:00:43', '2026-12-24 09:12:13', '2027-01-02 09:00:43'),
(7, 'Toys and Sports', 'categories/toys-and-sports-84834.png', 'Different types of Sports and Toy', '#1e3a5f', '2027-01-02 09:00:45', '2026-12-24 10:21:53', '2027-01-02 09:00:45'),
(8, 'Fashion', 'categories/fashion-70686.png', 'Clothes, Footwear', '#1e3a5f', '2027-01-02 09:00:39', '2026-12-24 10:26:32', '2027-01-02 09:00:39'),
(9, 'Footwear', 'categories/footwear-78887.png', NULL, '#1e3a5f', NULL, '2027-01-02 09:11:35', '2027-01-02 09:11:35'),
(10, 'Outerwear & Apparel', 'categories/outerwear-&-apparel-72581.png', NULL, '#1e3a5f', NULL, '2027-01-02 09:14:46', '2027-01-02 09:14:46'),
(11, 'Bags & Luggage', 'categories/bags-&-luggage-68240.png', NULL, '#1e3a5f', NULL, '2027-01-02 09:21:27', '2027-01-02 09:21:27'),
(12, 'Small Leather Goods', 'categories/small-leather-goods-81147.png', NULL, '#1e3a5f', NULL, '2027-01-02 09:26:09', '2027-01-02 09:26:09');

-- --------------------------------------------------------

--
-- Table structure for table `cities`
--

CREATE TABLE `cities` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `country_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `cities`
--

INSERT INTO `cities` (`id`, `country_id`, `name`, `created_at`, `updated_at`) VALUES
(1, 1, 'New York', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(2, 1, 'San Francisco', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(3, 1, 'Austin', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(4, 1, 'Chicago', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(5, 1, 'Seattle', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(6, 2, 'Dhaka', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(7, 2, 'Chattogram', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(8, 2, 'Sylhet', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(9, 2, 'Rajshahi', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(10, 2, 'Khulna', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(11, 3, 'London', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(12, 3, 'Manchester', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(13, 3, 'Birmingham', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(14, 3, 'Edinburgh', '2026-12-22 09:56:08', '2026-12-22 09:56:08');

-- --------------------------------------------------------

--
-- Table structure for table `colors`
--

CREATE TABLE `colors` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `color_name` varchar(255) NOT NULL,
  `color_code` varchar(20) NOT NULL DEFAULT '#1e293b',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `colors`
--

INSERT INTO `colors` (`id`, `color_name`, `color_code`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 'Navy', '#1e293b', '2026-12-22 09:56:08', '2026-12-22 09:56:08', NULL),
(2, 'Steel Gray', '#64748b', '2026-12-22 09:56:08', '2026-12-22 09:56:08', NULL),
(3, 'Crimson', '#dc143c', '2026-12-22 09:56:08', '2026-12-22 09:56:08', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `countries`
--

CREATE TABLE `countries` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `countries`
--

INSERT INTO `countries` (`id`, `name`, `created_at`, `updated_at`) VALUES
(1, 'United States', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(2, 'Bangladesh', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(3, 'United Kingdom', '2026-12-22 09:56:08', '2026-12-22 09:56:08');

-- --------------------------------------------------------

--
-- Table structure for table `coupons`
--

CREATE TABLE `coupons` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `coupon_code` varchar(255) NOT NULL,
  `type` tinyint(3) UNSIGNED NOT NULL DEFAULT 1,
  `discount` int(10) UNSIGNED NOT NULL,
  `validity` date NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `coupons`
--

INSERT INTO `coupons` (`id`, `coupon_code`, `type`, `discount`, `validity`, `created_at`, `updated_at`) VALUES
(1, 'SAVE10', 1, 10, '2027-06-22', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(2, 'FLAT20', 2, 20, '2027-06-22', '2026-12-22 09:56:08', '2026-12-22 09:56:08');

-- --------------------------------------------------------

--
-- Table structure for table `discounts`
--

CREATE TABLE `discounts` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `type` tinyint(3) UNSIGNED NOT NULL DEFAULT 1,
  `value` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `remarks` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `discounts`
--

INSERT INTO `discounts` (`id`, `name`, `type`, `value`, `start_date`, `end_date`, `is_active`, `remarks`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 'Seasonal 10%', 1, 10, NULL, NULL, 1, 'Standard 10% promotional discount', '2027-01-02 00:03:21', '2027-01-02 00:03:21', NULL),
(2, 'Clearance 15%', 1, 15, NULL, NULL, 1, '15% off selected outerwear', '2027-01-02 00:03:21', '2027-01-02 00:03:21', NULL),
(3, 'Audio Sale 20%', 1, 20, NULL, NULL, 1, '20% off audio electronics', '2027-01-02 00:03:21', '2027-01-02 00:03:21', NULL),
(4, 'Flat $15 Off', 2, 15, NULL, NULL, 1, 'Flat $15 discount per item', '2027-01-02 00:03:21', '2027-01-02 00:03:21', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `faqs`
--

CREATE TABLE `faqs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `question` varchar(255) NOT NULL,
  `answer` text NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `faqs`
--

INSERT INTO `faqs` (`id`, `question`, `answer`, `created_at`, `updated_at`) VALUES
(1, 'How long does shipping take?', 'Standard shipping arrives in 3–5 business days.', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(2, 'What is your return policy?', 'Unworn items may be returned within 30 days.', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(3, 'How do I use a coupon?', 'Enter SAVE10 or FLAT20 on your cart page before checkout.', '2026-12-22 09:56:08', '2026-12-22 09:56:08');

-- --------------------------------------------------------

--
-- Table structure for table `gender_groups`
--

CREATE TABLE `gender_groups` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `group_name` varchar(60) NOT NULL,
  `remarks` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `gender_groups`
--

INSERT INTO `gender_groups` (`id`, `group_name`, `remarks`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 'Male', 'Men\'s sizing and products', '2027-01-02 00:03:19', '2027-01-02 00:03:19', NULL),
(2, 'Female', 'Women\'s sizing and products', '2027-01-02 00:03:19', '2027-01-02 00:03:19', NULL),
(3, 'Boyz', 'Boys\' sizing and products', '2027-01-02 00:03:19', '2027-01-02 00:03:19', NULL),
(4, 'Girls', 'Girls\' sizing and products', '2027-01-02 00:03:19', '2027-01-02 00:03:19', NULL),
(5, 'Unisex', 'Universal sizing and products', '2027-01-02 00:03:19', '2027-01-02 00:03:19', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `home_sliders`
--

CREATE TABLE `home_sliders` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `badge_text` varchar(80) DEFAULT NULL,
  `title` varchar(160) NOT NULL,
  `subtitle` text DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `button_text` varchar(60) DEFAULT NULL,
  `button_link` varchar(255) DEFAULT NULL,
  `secondary_button_text` varchar(60) DEFAULT NULL,
  `secondary_button_link` varchar(255) DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `remarks` text DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `home_sliders`
--

INSERT INTO `home_sliders` (`id`, `badge_text`, `title`, `subtitle`, `image`, `button_text`, `button_link`, `secondary_button_text`, `secondary_button_link`, `sort_order`, `is_active`, `remarks`, `deleted_at`, `created_at`, `updated_at`) VALUES
(1, 'New Collection', 'Everyday essentials, curated to last.', 'Browse apparel, footwear, electronics, and accessories with real-time variant stock, dynamic discounts, and coupon codes.', NULL, 'Shop Catalog', '/shop', 'About Us', '/about', 1, 1, 'Primary homepage hero banner', NULL, '2027-01-02 00:03:21', '2027-01-02 00:03:21'),
(2, 'Audio Sale · 20% Off', 'Studio sound built for daily travel.', 'Active noise cancellation, 38-hour battery life, and multipoint wireless comfort — priced with live promotional discounts.', NULL, 'Shop Electronics', '/shop?category_id=3', 'View Headphones', '/product/studio-wireless-headphones', 2, 1, 'Featured electronics promo slide', NULL, '2027-01-02 00:03:21', '2027-01-02 00:03:21'),
(3, 'Seasonal Picks', 'Weather-ready layers & leather sneakers.', 'Save up to 15% on outerwear and explore minimal full-grain footwear made for city commutes and weekend miles.', NULL, 'Explore Apparel', '/shop?category_id=1', 'Browse Wishlist', '/wishlist', 3, 1, 'Seasonal apparel and footwear highlight', NULL, '2027-01-02 00:03:21', '2027-01-02 00:03:21');

-- --------------------------------------------------------

--
-- Table structure for table `inventories`
--

CREATE TABLE `inventories` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `product_id` bigint(20) UNSIGNED NOT NULL,
  `color_id` bigint(20) UNSIGNED NOT NULL,
  `size_id` bigint(20) UNSIGNED NOT NULL,
  `quantity` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `inventories`
--

INSERT INTO `inventories` (`id`, `product_id`, `color_id`, `size_id`, `quantity`, `created_at`, `updated_at`) VALUES
(13, 3, 1, 1, 10, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(14, 3, 1, 2, 8, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(15, 3, 2, 1, 11, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(16, 3, 2, 2, 9, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(17, 3, 3, 1, 15, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(18, 3, 3, 2, 16, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(19, 4, 1, 3, 25, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(20, 4, 2, 3, 11, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(21, 4, 3, 3, 18, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(22, 5, 1, 3, 14, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(23, 5, 2, 3, 9, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(24, 5, 3, 3, 22, '2026-12-22 09:56:08', '2026-12-22 09:56:08');

-- --------------------------------------------------------

--
-- Table structure for table `item_ledgers`
--

CREATE TABLE `item_ledgers` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `product_id` bigint(20) UNSIGNED NOT NULL,
  `color_id` bigint(20) UNSIGNED NOT NULL,
  `size_id` bigint(20) UNSIGNED NOT NULL,
  `quantity_stockin` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `quantity_stockout` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `item_ledgers`
--

INSERT INTO `item_ledgers` (`id`, `product_id`, `color_id`, `size_id`, `quantity_stockin`, `quantity_stockout`, `created_at`, `updated_at`) VALUES
(13, 3, 1, 1, 10, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(14, 3, 1, 2, 8, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(15, 3, 2, 1, 11, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(16, 3, 2, 2, 9, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(17, 3, 3, 1, 15, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(18, 3, 3, 2, 16, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(19, 4, 1, 3, 25, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(20, 4, 2, 3, 11, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(21, 4, 3, 3, 18, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(22, 5, 1, 3, 14, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(23, 5, 2, 3, 9, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(24, 5, 3, 3, 22, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08');

-- --------------------------------------------------------

--
-- Table structure for table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2025_01_01_000001_add_ecommerce_fields_to_users_table', 1),
(5, '2025_01_01_000002_create_catalog_tables', 1),
(6, '2025_01_01_000003_create_commerce_tables', 1),
(7, '2025_01_01_000004_add_remarks_to_categories_table', 2),
(8, '2025_01_01_000004_add_image_remarks_and_soft_deletes_to_subcategories_table', 3),
(9, '2026_12_24_000000_add_unique_name_constraints', 4),
(10, '2025_01_01_000005_add_unique_constraints_to_categories_and_subcategories', 5),
(11, '2025_01_01_000006_update_colors_and_sizes_tables', 5),
(12, '2025_01_01_000007_add_size_group_to_sizes_table', 5),
(13, '2025_01_01_000008_create_gender_groups_and_link_sizes_and_products', 5),
(14, '2025_01_01_000009_add_units_discounts_seo_wishlists_and_review_controls', 5),
(15, '2025_01_01_000010_create_home_sliders_table', 5);

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `order_code` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `sub_total` int(10) UNSIGNED NOT NULL,
  `discount` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `charge` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `total` int(10) UNSIGNED NOT NULL,
  `payment_method` tinyint(3) UNSIGNED NOT NULL DEFAULT 1,
  `order_status` tinyint(3) UNSIGNED NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `order_products`
--

CREATE TABLE `order_products` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `order_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `product_id` bigint(20) UNSIGNED NOT NULL,
  `color_id` bigint(20) UNSIGNED DEFAULT NULL,
  `size_id` bigint(20) UNSIGNED DEFAULT NULL,
  `price` int(10) UNSIGNED NOT NULL,
  `quantity` int(10) UNSIGNED NOT NULL,
  `review` text DEFAULT NULL,
  `star` tinyint(3) UNSIGNED DEFAULT NULL,
  `is_approved` tinyint(1) NOT NULL DEFAULT 1,
  `admin_reply` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `category_id` bigint(20) UNSIGNED NOT NULL,
  `subcategory_id` bigint(20) UNSIGNED DEFAULT NULL,
  `gender_group_id` bigint(20) UNSIGNED DEFAULT NULL,
  `unit_id` bigint(20) UNSIGNED DEFAULT NULL,
  `discount_id` bigint(20) UNSIGNED DEFAULT NULL,
  `product_name` varchar(255) NOT NULL,
  `price` int(10) UNSIGNED NOT NULL,
  `discount` tinyint(3) UNSIGNED NOT NULL DEFAULT 0,
  `after_discount` int(10) UNSIGNED NOT NULL,
  `brand` varchar(255) DEFAULT NULL,
  `short_desp` text NOT NULL,
  `long_desp` longtext DEFAULT NULL,
  `additional_info` longtext DEFAULT NULL,
  `preview` varchar(255) DEFAULT NULL,
  `slug` varchar(255) NOT NULL,
  `sku` varchar(255) NOT NULL,
  `meta_title` varchar(160) DEFAULT NULL,
  `meta_keywords` varchar(500) DEFAULT NULL,
  `meta_description` text DEFAULT NULL,
  `og_title` varchar(160) DEFAULT NULL,
  `og_description` text DEFAULT NULL,
  `og_image` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `category_id`, `subcategory_id`, `gender_group_id`, `unit_id`, `discount_id`, `product_name`, `price`, `discount`, `after_discount`, `brand`, `short_desp`, `long_desp`, `additional_info`, `preview`, `slug`, `sku`, `meta_title`, `meta_keywords`, `meta_description`, `og_title`, `og_description`, `og_image`, `created_at`, `updated_at`) VALUES
(3, 2, NULL, NULL, NULL, NULL, 'Transit Leather Low Sneaker', 120, 0, 120, 'Kestrel', 'Minimal full-grain leather sneaker.', 'Minimal full-grain leather sneaker. Built for durable daily use.', NULL, NULL, 'transit-leather-low-sneaker', 'FTW-200101', NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(4, 3, NULL, NULL, NULL, NULL, 'Studio Wireless Headphones', 220, 20, 176, 'Sonora', 'Active noise cancelling over-ear headphones.', 'Active noise cancelling over-ear headphones. Built for durable daily use.', NULL, NULL, 'studio-wireless-headphones', 'ELC-300101', NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(5, 4, NULL, NULL, NULL, NULL, 'Commuter Canvas Backpack', 95, 10, 86, 'Wayfarer', '22L waxed canvas daypack with 16-inch laptop sleeve.', '22L waxed canvas daypack with 16-inch laptop sleeve. Built for durable daily use.', NULL, NULL, 'commuter-canvas-backpack', 'ACC-400101', NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-22 09:56:08', '2026-12-22 09:56:08');

-- --------------------------------------------------------

--
-- Table structure for table `seo_settings`
--

CREATE TABLE `seo_settings` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `page_key` varchar(60) NOT NULL,
  `page_label` varchar(100) NOT NULL,
  `meta_title` varchar(160) DEFAULT NULL,
  `meta_keywords` varchar(500) DEFAULT NULL,
  `meta_description` text DEFAULT NULL,
  `og_title` varchar(160) DEFAULT NULL,
  `og_description` text DEFAULT NULL,
  `og_image` varchar(255) DEFAULT NULL,
  `content_html` longtext DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `seo_settings`
--

INSERT INTO `seo_settings` (`id`, `page_key`, `page_label`, `meta_title`, `meta_keywords`, `meta_description`, `og_title`, `og_description`, `og_image`, `content_html`, `created_at`, `updated_at`) VALUES
(1, 'home', 'Home Page', 'EasyCommerce — Everyday Essentials, Curated to Last', 'easycommerce, online store, apparel, footwear, electronics, accessories', 'Shop curated apparel, footwear, electronics, and accessories with dynamic discounts, live variant stock, reviews, and wishlists.', 'EasyCommerce — Everyday Essentials, Curated to Last', 'Browse quality apparel, footwear, electronics, and everyday essentials at EasyCommerce.', NULL, NULL, '2027-01-02 00:03:21', '2027-01-02 00:03:21'),
(2, 'about', 'About Us Page', 'About Us — EasyCommerce', 'about easycommerce, brand story, quality essentials, online retail', 'Learn about EasyCommerce, our commitment to lasting quality, fair pricing, and responsive customer support.', 'About EasyCommerce — Our Story & Values', 'Discover the story behind EasyCommerce and how we source everyday essentials built to last.', NULL, '<h2>Built for Everyday Utility</h2><p>EasyCommerce curates dependable apparel, footwear, electronics, and carry goods designed for daily life. Every product is stocked with transparent variant availability, clear sizing across gender groups, and honest pricing.</p><h3>What We Stand For</h3><ul><li><strong>Thoughtful Quality:</strong> Materials chosen for comfort, durability, and longevity.</li><li><strong>Transparent Pricing:</strong> Clear dynamic discounts and seasonal offers with no hidden surprises.</li><li><strong>Customer Care:</strong> Verified reviews, easy wishlists, and straightforward 30-day returns.</li></ul>', '2027-01-02 00:03:21', '2027-01-02 00:03:21'),
(3, 'shop', 'Shop Catalog Page', 'Shop Catalog — EasyCommerce', 'shop catalog, buy apparel, sneakers, audio, backpacks', 'Filter and explore the full EasyCommerce catalog by category, gender group, color, size, and price.', 'Shop Catalog — EasyCommerce', 'Explore curated apparel, footwear, electronics, and accessories with live inventory filtering.', NULL, NULL, '2027-01-02 00:03:21', '2027-01-02 00:03:21');

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('wKjnkw5dYakt8y9XQmFInZhPOHIZ08adnsP7D2qq', 1, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'YTo2OntzOjY6Il90b2tlbiI7czo0MDoiaTN2U0xMbmJHdkxHUXBhRkpPcTg1TzlzTUNWVW53cElWbVg5alhNcyI7czozOiJ1cmwiO2E6MDp7fXM6OToiX3ByZXZpb3VzIjthOjI6e3M6MzoidXJsIjtzOjQxOiJodHRwOi8vMTI3LjAuMC4xOjgwMDAvYWRtaW4vc3ViY2F0ZWdvcmllcyI7czo1OiJyb3V0ZSI7czoxOToiYWRtaW4uc3ViY2F0ZWdvcmllcyI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fXM6NTA6ImxvZ2luX3dlYl81OWJhMzZhZGRjMmIyZjk0MDE1ODBmMDE0YzdmNThlYTRlMzA5ODlkIjtpOjE7czoxNzoicGFzc3dvcmRfaGFzaF93ZWIiO3M6NjQ6Ijg1ZTNiMDA1OGI0MGYzM2FjMjA3NTMzNGQyMGZmZTIzZWQ0ZDJhYmJkNGRhNTAwOTllMzk3OTI0ZmVlYzJiODUiO30=', 1798915058);

-- --------------------------------------------------------

--
-- Table structure for table `sizes`
--

CREATE TABLE `sizes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `gender_group_id` bigint(20) UNSIGNED NOT NULL,
  `size_name` varchar(255) NOT NULL,
  `remarks` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sizes`
--

INSERT INTO `sizes` (`id`, `gender_group_id`, `size_name`, `remarks`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 5, 'M', NULL, '2026-12-22 09:56:08', '2026-12-22 09:56:08', NULL),
(2, 5, 'L', NULL, '2026-12-22 09:56:08', '2026-12-22 09:56:08', NULL),
(3, 5, 'One Size', NULL, '2026-12-22 09:56:08', '2026-12-22 09:56:08', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `subcategories`
--

CREATE TABLE `subcategories` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `category_id` bigint(20) UNSIGNED NOT NULL,
  `subcategory_name` varchar(255) NOT NULL,
  `subcategory_image` varchar(255) DEFAULT NULL,
  `remarks` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `subcategories`
--

INSERT INTO `subcategories` (`id`, `category_id`, `subcategory_name`, `subcategory_image`, `remarks`, `created_at`, `updated_at`, `deleted_at`) VALUES
(6, 4, 'Hand Bag', 'subcategories/hand-bag-57036.png', 'Hand Bag', '2027-01-02 05:53:38', '2027-01-02 08:56:43', '2027-01-02 08:56:43'),
(7, 4, 'Backpack', 'subcategories/backpack-64750.png', 'Backpack', '2027-01-02 05:54:07', '2027-01-02 08:56:41', '2027-01-02 08:56:41'),
(8, 4, 'Wallets', 'subcategories/wallets-44718.png', 'Wallets', '2027-01-02 05:55:43', '2027-01-02 08:56:40', '2027-01-02 08:56:40'),
(9, 4, 'purses', 'subcategories/purses-89570.png', 'purses', '2027-01-02 05:59:00', '2027-01-02 08:56:39', '2027-01-02 08:56:39'),
(10, 4, 'Necklaces', 'subcategories/necklaces-72671.png', 'Necklaces', '2027-01-02 05:59:59', '2027-01-02 08:56:37', '2027-01-02 08:56:37'),
(11, 4, 'Bracelets', 'subcategories/bracelets-54783.png', 'Bracelets', '2027-01-02 06:04:22', '2027-01-02 08:56:36', '2027-01-02 08:56:36'),
(12, 4, 'Sunglass', 'subcategories/sunglass-43938.png', 'Sunglass', '2027-01-02 06:12:06', '2027-01-02 08:56:35', '2027-01-02 08:56:35'),
(13, 3, 'Personal & Mobile Devices', 'subcategories/personal-&-mobile-devices-34287.png', 'Personal & Mobile Devices', '2027-01-02 06:53:19', '2027-01-02 08:56:34', '2027-01-02 08:56:34'),
(14, 3, 'Computing & Office Equipment', 'subcategories/computing-&-office-equipment-75646.png', 'Computing & Office Equipment', '2027-01-02 07:40:42', '2027-01-02 08:56:32', '2027-01-02 08:56:32'),
(15, 3, 'Audio & Video (Entertainment)', 'subcategories/audio-&-video-(entertainment)-33021.png', 'Audio & Video (Entertainment)', '2027-01-02 07:43:22', '2027-01-02 08:56:31', '2027-01-02 08:56:31'),
(16, 3, 'Personal Care & Health', 'subcategories/personal-care-&-health-52046.png', 'Personal Care & Health', '2027-01-02 07:44:52', '2027-01-02 08:56:29', '2027-01-02 08:56:29'),
(17, 8, 'Mens Shirt', 'subcategories/mens-shirt-77696.png', 'Mens Shirt', '2027-01-02 08:03:40', '2027-01-02 08:56:27', '2027-01-02 08:56:27'),
(18, 8, 'Polo Shirt', 'subcategories/polo-shirt-30048.png', 'Polo Shirt', '2027-01-02 08:08:23', '2027-01-02 08:56:26', '2027-01-02 08:56:26'),
(19, 8, 'T-Shirt', 'subcategories/t-shirt-52268.png', 'T-Shirt', '2027-01-02 08:14:06', '2027-01-02 08:56:24', '2027-01-02 08:56:24'),
(20, 8, 'Pant', 'subcategories/pant-65756.png', 'Pant', '2027-01-02 08:18:55', '2027-01-02 08:56:22', '2027-01-02 08:56:22'),
(21, 8, 'Footwear', 'subcategories/footwear-32537.png', 'Footwear', '2027-01-02 08:22:25', '2027-01-02 08:56:20', '2027-01-02 08:56:20'),
(22, 5, 'Living Room Furniture', 'subcategories/living-room-furniture-57212.png', 'Living Room Furniture', '2027-01-02 08:28:02', '2027-01-02 08:56:18', '2027-01-02 08:56:18'),
(23, 5, 'Bedroom Furniture', 'subcategories/bedroom-furniture-50682.png', 'Bedroom Furniture', '2027-01-02 08:42:37', '2027-01-02 08:56:16', '2027-01-02 08:56:16'),
(24, 5, 'Dining Room Furniture', 'subcategories/dining-room-furniture-92911.png', 'Dining Room Furniture', '2027-01-02 08:44:38', '2027-01-02 08:56:03', '2027-01-02 08:56:03'),
(25, 5, 'Office Furniture', 'subcategories/office-furniture-70574.png', 'Office Furniture', '2027-01-02 08:47:32', '2027-01-02 08:56:01', '2027-01-02 08:56:01'),
(26, 11, 'Tote bags', 'subcategories/tote-bags-37458.png', 'Tote bags', '2027-01-02 11:00:57', '2027-01-02 11:00:57', NULL),
(27, 11, 'Shoulder Bag', 'subcategories/shoulder-bag-97452.png', 'Shoulder Bag', '2027-01-02 11:02:09', '2027-01-02 11:02:09', NULL),
(28, 11, 'Backpacks', 'subcategories/backpacks-68498.png', 'Backpacks', '2027-01-02 12:18:34', '2027-01-02 12:18:34', NULL),
(29, 11, 'Laptop bags', 'subcategories/laptop-bags-83045.png', 'Laptop bags', '2027-01-02 12:20:37', '2027-01-02 12:20:37', NULL),
(30, 11, 'Travel Luggage and Tolly', 'subcategories/travel-luggage-and-tolly-83264.png', 'Travel bags', '2027-01-02 12:23:07', '2027-01-02 12:23:07', NULL),
(31, 11, 'Brief Case', 'subcategories/brief-case-91413.png', 'Brief Case', '2027-01-02 12:24:12', '2027-01-02 12:24:12', NULL),
(32, 11, 'Vanity Bag', 'subcategories/vanity-bag-38022.png', 'Vanity Bag', '2027-01-02 12:32:12', '2027-01-02 12:32:12', NULL),
(33, 12, 'Purse', 'subcategories/purse-21996.png', 'Purse', '2027-01-02 12:32:56', '2027-01-02 12:37:38', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `thumbnails`
--

CREATE TABLE `thumbnails` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `product_id` bigint(20) UNSIGNED NOT NULL,
  `thumbnail` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `units`
--

CREATE TABLE `units` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `unit_name` varchar(60) NOT NULL,
  `short_code` varchar(20) DEFAULT NULL,
  `remarks` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `units`
--

INSERT INTO `units` (`id`, `unit_name`, `short_code`, `remarks`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 'Piece', 'pcs', 'Individual unit item', '2027-01-02 00:03:21', '2027-01-02 00:03:21', NULL),
(2, 'Pair', 'pair', 'Sold as a matching pair', '2027-01-02 00:03:21', '2027-01-02 00:03:21', NULL),
(3, 'Set', 'set', 'Grouped product set', '2027-01-02 00:03:21', '2027-01-02 00:03:21', NULL),
(4, 'Box', 'box', 'Packaged box', '2027-01-02 00:03:21', '2027-01-02 00:03:21', NULL),
(5, 'Kilogram', 'kg', 'Measured by weight in kg', '2027-01-02 00:03:21', '2027-01-02 00:03:21', NULL),
(6, 'Dozen', 'DZN', NULL, '2027-01-02 00:11:50', '2027-01-02 00:11:50', NULL),
(7, 'Litre', 'Ltr', NULL, '2027-01-02 00:12:35', '2027-01-02 00:12:35', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(255) NOT NULL DEFAULT 'customer',
  `is_admin` tinyint(1) NOT NULL DEFAULT 0,
  `country` varchar(255) DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `photo` varchar(255) DEFAULT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `role`, `is_admin`, `country`, `phone`, `address`, `photo`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Store Admin', 'admin@easycommerce.local', '2026-12-22 09:56:08', '$2y$12$S9JzDhcCcNmVtl4vLCtFsutPtfdVYepubOffDW/Zc/BQKceBUyEaa', 'admin', 1, NULL, NULL, NULL, NULL, NULL, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(2, 'Alex Morgan', 'customer@easycommerce.local', '2026-12-22 09:56:08', '$2y$12$GR.910VHX7IEnTXRZERGCebBOWXqq3YID5nSl1EZ7zedZxhrH/hTW', 'customer', 0, 'United States', '+1 555-0148', '420 Market Street, Suite 300', NULL, NULL, '2026-12-22 09:56:08', '2026-12-22 09:56:08');

-- --------------------------------------------------------

--
-- Table structure for table `wishlists`
--

CREATE TABLE `wishlists` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `product_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `billings`
--
ALTER TABLE `billings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `billings_order_id_foreign` (`order_id`),
  ADD KEY `billings_country_id_foreign` (`country_id`),
  ADD KEY `billings_city_id_foreign` (`city_id`);

--
-- Indexes for table `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

--
-- Indexes for table `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

--
-- Indexes for table `carts`
--
ALTER TABLE `carts`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `carts_user_id_product_id_color_id_size_id_unique` (`user_id`,`product_id`,`color_id`,`size_id`),
  ADD KEY `carts_product_id_foreign` (`product_id`),
  ADD KEY `carts_color_id_foreign` (`color_id`),
  ADD KEY `carts_size_id_foreign` (`size_id`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `categories_category_name_unique` (`category_name`);

--
-- Indexes for table `cities`
--
ALTER TABLE `cities`
  ADD PRIMARY KEY (`id`),
  ADD KEY `cities_country_id_foreign` (`country_id`);

--
-- Indexes for table `colors`
--
ALTER TABLE `colors`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `colors_color_name_unique` (`color_name`);

--
-- Indexes for table `countries`
--
ALTER TABLE `countries`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `countries_name_unique` (`name`);

--
-- Indexes for table `coupons`
--
ALTER TABLE `coupons`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `coupons_coupon_code_unique` (`coupon_code`);

--
-- Indexes for table `discounts`
--
ALTER TABLE `discounts`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `discounts_name_unique` (`name`);

--
-- Indexes for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Indexes for table `faqs`
--
ALTER TABLE `faqs`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `gender_groups`
--
ALTER TABLE `gender_groups`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `gender_groups_group_name_unique` (`group_name`);

--
-- Indexes for table `home_sliders`
--
ALTER TABLE `home_sliders`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `inventories`
--
ALTER TABLE `inventories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `inventories_product_id_color_id_size_id_unique` (`product_id`,`color_id`,`size_id`),
  ADD KEY `inventories_color_id_foreign` (`color_id`),
  ADD KEY `inventories_size_id_foreign` (`size_id`);

--
-- Indexes for table `item_ledgers`
--
ALTER TABLE `item_ledgers`
  ADD PRIMARY KEY (`id`),
  ADD KEY `item_ledgers_product_id_foreign` (`product_id`),
  ADD KEY `item_ledgers_color_id_foreign` (`color_id`),
  ADD KEY `item_ledgers_size_id_foreign` (`size_id`);

--
-- Indexes for table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indexes for table `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `orders_order_code_unique` (`order_code`),
  ADD KEY `orders_user_id_foreign` (`user_id`);

--
-- Indexes for table `order_products`
--
ALTER TABLE `order_products`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_products_order_id_foreign` (`order_id`),
  ADD KEY `order_products_user_id_foreign` (`user_id`),
  ADD KEY `order_products_product_id_foreign` (`product_id`),
  ADD KEY `order_products_color_id_foreign` (`color_id`),
  ADD KEY `order_products_size_id_foreign` (`size_id`);

--
-- Indexes for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `products_slug_unique` (`slug`),
  ADD UNIQUE KEY `products_sku_unique` (`sku`),
  ADD KEY `products_category_id_foreign` (`category_id`),
  ADD KEY `products_subcategory_id_foreign` (`subcategory_id`),
  ADD KEY `products_gender_group_id_foreign` (`gender_group_id`),
  ADD KEY `products_unit_id_foreign` (`unit_id`),
  ADD KEY `products_discount_id_foreign` (`discount_id`);

--
-- Indexes for table `seo_settings`
--
ALTER TABLE `seo_settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `seo_settings_page_key_unique` (`page_key`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indexes for table `sizes`
--
ALTER TABLE `sizes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `sizes_gender_group_id_size_name_unique` (`gender_group_id`,`size_name`);

--
-- Indexes for table `subcategories`
--
ALTER TABLE `subcategories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `subcategories_subcategory_name_unique` (`subcategory_name`),
  ADD KEY `subcategories_category_id_foreign` (`category_id`);

--
-- Indexes for table `thumbnails`
--
ALTER TABLE `thumbnails`
  ADD PRIMARY KEY (`id`),
  ADD KEY `thumbnails_product_id_foreign` (`product_id`);

--
-- Indexes for table `units`
--
ALTER TABLE `units`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `units_unit_name_unique` (`unit_name`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- Indexes for table `wishlists`
--
ALTER TABLE `wishlists`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `wishlists_user_id_product_id_unique` (`user_id`,`product_id`),
  ADD KEY `wishlists_product_id_foreign` (`product_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `billings`
--
ALTER TABLE `billings`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `carts`
--
ALTER TABLE `carts`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `cities`
--
ALTER TABLE `cities`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `colors`
--
ALTER TABLE `colors`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `countries`
--
ALTER TABLE `countries`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `coupons`
--
ALTER TABLE `coupons`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `discounts`
--
ALTER TABLE `discounts`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `faqs`
--
ALTER TABLE `faqs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `gender_groups`
--
ALTER TABLE `gender_groups`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `home_sliders`
--
ALTER TABLE `home_sliders`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `inventories`
--
ALTER TABLE `inventories`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT for table `item_ledgers`
--
ALTER TABLE `item_ledgers`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `order_products`
--
ALTER TABLE `order_products`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `seo_settings`
--
ALTER TABLE `seo_settings`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `sizes`
--
ALTER TABLE `sizes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `subcategories`
--
ALTER TABLE `subcategories`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- AUTO_INCREMENT for table `thumbnails`
--
ALTER TABLE `thumbnails`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `units`
--
ALTER TABLE `units`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `wishlists`
--
ALTER TABLE `wishlists`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `billings`
--
ALTER TABLE `billings`
  ADD CONSTRAINT `billings_city_id_foreign` FOREIGN KEY (`city_id`) REFERENCES `cities` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `billings_country_id_foreign` FOREIGN KEY (`country_id`) REFERENCES `countries` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `billings_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `carts`
--
ALTER TABLE `carts`
  ADD CONSTRAINT `carts_color_id_foreign` FOREIGN KEY (`color_id`) REFERENCES `colors` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `carts_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `carts_size_id_foreign` FOREIGN KEY (`size_id`) REFERENCES `sizes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `carts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `cities`
--
ALTER TABLE `cities`
  ADD CONSTRAINT `cities_country_id_foreign` FOREIGN KEY (`country_id`) REFERENCES `countries` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `inventories`
--
ALTER TABLE `inventories`
  ADD CONSTRAINT `inventories_color_id_foreign` FOREIGN KEY (`color_id`) REFERENCES `colors` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `inventories_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `inventories_size_id_foreign` FOREIGN KEY (`size_id`) REFERENCES `sizes` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `item_ledgers`
--
ALTER TABLE `item_ledgers`
  ADD CONSTRAINT `item_ledgers_color_id_foreign` FOREIGN KEY (`color_id`) REFERENCES `colors` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `item_ledgers_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `item_ledgers_size_id_foreign` FOREIGN KEY (`size_id`) REFERENCES `sizes` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `order_products`
--
ALTER TABLE `order_products`
  ADD CONSTRAINT `order_products_color_id_foreign` FOREIGN KEY (`color_id`) REFERENCES `colors` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `order_products_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_products_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_products_size_id_foreign` FOREIGN KEY (`size_id`) REFERENCES `sizes` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `order_products_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `products_discount_id_foreign` FOREIGN KEY (`discount_id`) REFERENCES `discounts` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `products_gender_group_id_foreign` FOREIGN KEY (`gender_group_id`) REFERENCES `gender_groups` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `products_subcategory_id_foreign` FOREIGN KEY (`subcategory_id`) REFERENCES `subcategories` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `products_unit_id_foreign` FOREIGN KEY (`unit_id`) REFERENCES `units` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `sizes`
--
ALTER TABLE `sizes`
  ADD CONSTRAINT `sizes_gender_group_id_foreign` FOREIGN KEY (`gender_group_id`) REFERENCES `gender_groups` (`id`);

--
-- Constraints for table `subcategories`
--
ALTER TABLE `subcategories`
  ADD CONSTRAINT `subcategories_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `thumbnails`
--
ALTER TABLE `thumbnails`
  ADD CONSTRAINT `thumbnails_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `wishlists`
--
ALTER TABLE `wishlists`
  ADD CONSTRAINT `wishlists_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `wishlists_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
