-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 24, 2026 at 12:49 PM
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
-- Database: `easycomm`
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
(1, 'Apparel', 'categories/apparel-79781.png', 'Clothes', '#1e3a5f', NULL, '2026-12-22 09:56:08', '2026-12-24 04:42:15'),
(2, 'Home Appliance', 'categories/home-appliance-21714.png', 'Freedge, Washing Machine etc', '#0f766e', NULL, '2026-12-22 09:56:08', '2026-12-24 04:55:56'),
(3, 'Electronics', 'categories/electronics-79370.png', 'Electronics', '#334155', NULL, '2026-12-22 09:56:08', '2026-12-24 04:42:28'),
(4, 'Accessories', 'categories/accessories-22100.png', 'Accessories', '#9a3412', NULL, '2026-12-22 09:56:08', '2026-12-24 04:42:03'),
(5, 'Furniture', 'categories/furniture-16440.png', 'Sofa, Almirah, Bed', '#1e3a5f', NULL, '2026-12-22 11:59:58', '2026-12-24 04:43:12'),
(6, 'Food', 'categories/food-12201.png', 'Food', '#1e3a5f', NULL, '2026-12-24 04:26:17', '2026-12-24 04:42:53'),
(7, 'Toys and Sports', 'categories/toys-and-sports-61387.png', 'Toys and Sports', '#1e3a5f', NULL, '2026-12-24 04:41:25', '2026-12-24 04:55:56'),
(8, 'Land Home', 'categories/land-and-home-15469.png', 'test', '#1e3a5f', '2026-12-24 05:06:48', '2026-12-24 04:57:27', '2026-12-24 05:06:48');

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
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `colors`
--

INSERT INTO `colors` (`id`, `color_name`, `color_code`, `created_at`, `updated_at`) VALUES
(1, 'Navy', '#1e293b', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(2, 'Steel Gray', '#64748b', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(3, 'Crimson', '#dc143c', '2026-12-22 09:56:08', '2026-12-22 09:56:08');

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
(1, 1, 1, 1, 9, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(2, 1, 1, 2, 21, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(3, 1, 2, 1, 16, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(4, 1, 2, 2, 15, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(5, 1, 3, 1, 15, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(6, 1, 3, 2, 19, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(7, 2, 1, 1, 18, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(8, 2, 1, 2, 19, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(9, 2, 2, 1, 12, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(10, 2, 2, 2, 16, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(11, 2, 3, 1, 21, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(12, 2, 3, 2, 15, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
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
(1, 1, 1, 1, 9, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(2, 1, 1, 2, 21, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(3, 1, 2, 1, 16, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(4, 1, 2, 2, 15, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(5, 1, 3, 1, 15, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(6, 1, 3, 2, 19, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(7, 2, 1, 1, 18, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(8, 2, 1, 2, 19, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(9, 2, 2, 1, 12, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(10, 2, 2, 2, 16, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(11, 2, 3, 1, 21, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(12, 2, 3, 2, 15, 0, '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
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
(8, '2025_01_01_000004_add_image_remarks_and_soft_deletes_to_subcategories_table', 3);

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
  `product_name` varchar(255) NOT NULL,
  `price` int(10) UNSIGNED NOT NULL,
  `discount` tinyint(3) UNSIGNED NOT NULL DEFAULT 0,
  `after_discount` int(10) UNSIGNED NOT NULL,
  `brand` varchar(255) DEFAULT NULL,
  `short_desp` varchar(255) NOT NULL,
  `long_desp` longtext DEFAULT NULL,
  `additional_info` longtext DEFAULT NULL,
  `preview` varchar(255) DEFAULT NULL,
  `slug` varchar(255) NOT NULL,
  `sku` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `category_id`, `subcategory_id`, `product_name`, `price`, `discount`, `after_discount`, `brand`, `short_desp`, `long_desp`, `additional_info`, `preview`, `slug`, `sku`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'Heavyweight Cotton Crew Tee', 45, 10, 41, 'Northline', 'Soft 240gsm combed organic cotton tee.', 'Soft 240gsm combed organic cotton tee. Built for durable daily use.', NULL, NULL, 'heavyweight-cotton-crew-tee', 'APP-100101', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(2, 1, 2, 'All-Weather Field Jacket', 165, 15, 140, 'Ridgeway', 'Water-resistant breathable shell with zip pockets.', 'Water-resistant breathable shell with zip pockets. Built for durable daily use.', NULL, NULL, 'all-weather-field-jacket', 'APP-100102', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(3, 2, 3, 'Transit Leather Low Sneaker', 120, 0, 120, 'Kestrel', 'Minimal full-grain leather sneaker.', 'Minimal full-grain leather sneaker. Built for durable daily use.', NULL, NULL, 'transit-leather-low-sneaker', 'FTW-200101', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(4, 3, 4, 'Studio Wireless Headphones', 220, 20, 176, 'Sonora', 'Active noise cancelling over-ear headphones.', 'Active noise cancelling over-ear headphones. Built for durable daily use.', NULL, NULL, 'studio-wireless-headphones', 'ELC-300101', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(5, 4, 5, 'Commuter Canvas Backpack', 95, 10, 86, 'Wayfarer', '22L waxed canvas daypack with 16-inch laptop sleeve.', '22L waxed canvas daypack with 16-inch laptop sleeve. Built for durable daily use.', NULL, NULL, 'commuter-canvas-backpack', 'ACC-400101', '2026-12-22 09:56:08', '2026-12-22 09:56:08');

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
('lv1GMSlLS48ikkPMxnZ2LW3thRbawnSGxf4FQVz3', 1, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'YTo2OntzOjY6Il90b2tlbiI7czo0MDoiWEdkQm1qaUxkZmhjN2Y0d1liMkhudm5kUXlQT0RTQkhQWDRqNGNzZSI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7czo0OiJob21lIjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czozOiJ1cmwiO2E6MDp7fXM6NTA6ImxvZ2luX3dlYl81OWJhMzZhZGRjMmIyZjk0MDE1ODBmMDE0YzdmNThlYTRlMzA5ODlkIjtpOjE7czoxNzoicGFzc3dvcmRfaGFzaF93ZWIiO3M6NjQ6ImI4YTU0MDU4YzRkMWFmODllYjdkZWU3YzBiYmRhNTMxZmVjNDkzOGMzMTQxNjA2NGVmZjIzYjE2N2Y5YTNhMzciO30=', 1798112572);

-- --------------------------------------------------------

--
-- Table structure for table `sizes`
--

CREATE TABLE `sizes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `size_name` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sizes`
--

INSERT INTO `sizes` (`id`, `size_name`, `created_at`, `updated_at`) VALUES
(1, 'M', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(2, 'L', '2026-12-22 09:56:08', '2026-12-22 09:56:08'),
(3, 'One Size', '2026-12-22 09:56:08', '2026-12-22 09:56:08');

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
(1, 1, 'T-Shirts & Tops', 'subcategories/t-shirts-&-tops-86445.png', 'T-Shirts', '2026-12-22 09:56:08', '2026-12-24 05:42:52', NULL),
(2, 1, 'Outerwear', NULL, NULL, '2026-12-22 09:56:08', '2026-12-22 09:56:08', NULL),
(3, 2, 'Sneakers', NULL, NULL, '2026-12-22 09:56:08', '2026-12-22 09:56:08', NULL),
(4, 3, 'Audio', NULL, NULL, '2026-12-22 09:56:08', '2026-12-22 09:56:08', NULL),
(5, 4, 'Bags', NULL, NULL, '2026-12-22 09:56:08', '2026-12-22 09:56:08', NULL),
(6, 3, 'Televission', 'subcategories/televission-24975.png', 'Television', '2026-12-24 05:41:10', '2026-12-24 05:41:10', NULL);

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
  ADD PRIMARY KEY (`id`);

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
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `countries`
--
ALTER TABLE `countries`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `coupons`
--
ALTER TABLE `coupons`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `coupons_coupon_code_unique` (`coupon_code`);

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
  ADD KEY `products_subcategory_id_foreign` (`subcategory_id`);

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
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `subcategories`
--
ALTER TABLE `subcategories`
  ADD PRIMARY KEY (`id`),
  ADD KEY `subcategories_category_id_foreign` (`category_id`);

--
-- Indexes for table `thumbnails`
--
ALTER TABLE `thumbnails`
  ADD PRIMARY KEY (`id`),
  ADD KEY `thumbnails_product_id_foreign` (`product_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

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
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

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
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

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
-- AUTO_INCREMENT for table `sizes`
--
ALTER TABLE `sizes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `subcategories`
--
ALTER TABLE `subcategories`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `thumbnails`
--
ALTER TABLE `thumbnails`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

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
  ADD CONSTRAINT `products_subcategory_id_foreign` FOREIGN KEY (`subcategory_id`) REFERENCES `subcategories` (`id`) ON DELETE SET NULL;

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
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
