const Error400 = require("../../errors/Error400");
const CreditNote = require("../../models/billingAndInvoices/creditNote");
const DebitNote = require("../../models/billingAndInvoices/debitNote");
const PurchaseOrder = require("../../models/billingAndInvoices/purchaseOrder");
const SaleInvoice = require("../../models/billingAndInvoices/saleInvoice");
const ApiResponseHandler = require("../../utils/responseHandler");


const getFinancialRegisters = async (req, res) => {
    try {
        const registerType = req.query.registerType;
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const validRegisterTypes = ["sales", "purchase", "debit", "credit", "expense"];

        if (registerType && !validRegisterTypes.includes(registerType)) {
            throw new Error400("Invalid register type. Must be one of: sales, purchase, debit, credit, expense");
        }

        let financialRegisters = [];
        let totalCount = 0;

        if (registerType) {
            // Single register type with specific projections
            switch (registerType) {
                case "sales":
                    const salesPipeline = [
                        {
                            $project: {
                                customerName: "$customerDetails.customerName",
                                invoiceNumber: "$invoiceDetails.invoiceNumber",
                                invoiceDate: "$invoiceDetails.invoiceDate",
                                invoiceValue: "$pricingDetails.totalOrderValueWithoutGST",
                                discount: "$pricingDetails.discount",
                                afterDiscount: {
                                    $subtract: [
                                        "$pricingDetails.totalOrderValueWithoutGST",
                                        {
                                            $divide: [
                                                { $multiply: ["$pricingDetails.totalOrderValueWithoutGST", "$pricingDetails.discount"] },
                                                100
                                            ]
                                        }
                                    ]
                                },
                                cgst: "$pricingDetails.cgst",
                                sgst: "$pricingDetails.sgst",
                                igst: "$pricingDetails.igst",
                                netGSTAmount: {
                                            $divide: [
                                                { $multiply: ["$pricingDetails.totalOrderValueWithoutGST", "$pricingDetails.gstApplicable"] },
                                                100
                                            ]
                                },
                                totalAmount: "$pricingDetails.finalAmountIncludingGST",
                                createdAt: 1
                            }
                        },
                        { $sort: { createdAt: -1 } },
                        {
                            $facet: {
                                data: [{ $skip: skip }, { $limit: limit }],
                                totalCount: [{ $count: "count" }]
                            }
                        }
                    ];
                    const salesResult = await SaleInvoice.aggregate(salesPipeline);
                    financialRegisters = salesResult[0].data || [];
                    totalCount = salesResult[0].totalCount[0]?.count || 0;
                    break;

                case "purchase":
                    const purchasePipeline = [
                        {
                            $project: {
                                vendorName: "$vendorDetails.vendorName",
                                poNumber: "$purchaseOrderDetails.purchaseOrderNumber",
                                poDate: "$purchaseOrderDetails.date",
                                poValue: "$pricingDetails.totalOrderValueWithoutGST",
                                cgst: "$pricingDetails.cgst",
                                sgst: "$pricingDetails.sgst",
                                igst: "$pricingDetails.igst",
                                netGSTAmount: {
                                            $divide: [
                                                { $multiply: ["$pricingDetails.totalOrderValueWithoutGST", "$pricingDetails.gstApplicable"] },
                                                100
                                            ]
                                },
                                totalAmount: "$pricingDetails.finalAmountIncludingGST",
                                createdAt: 1
                            }
                        },
                        { $sort: { createdAt: -1 } },
                        {
                            $facet: {
                                data: [{ $skip: skip }, { $limit: limit }],
                                totalCount: [{ $count: "count" }]
                            }
                        }
                    ];
                    const purchaseResult = await PurchaseOrder.aggregate(purchasePipeline);
                    financialRegisters = purchaseResult[0].data || [];
                    totalCount = purchaseResult[0].totalCount[0]?.count || 0;
                    break;

                case "credit":
                    const creditPipeline = [
                        // Unwind products to show each product as separate row
                        { $unwind: { path: "$productDetails", preserveNullAndEmptyArrays: true } },
                        {
                            $project: {
                                creditNoteNo: "$creditNoteDetails.creditNoteNumber",
                                creditNoteDate: "$creditNoteDetails.creditNoteDate",
                                customerName: "$customerDetails.customerName",
                                productName: "$productDetails.productName",
                                quantityCredited: "$productDetails.creditQuantity",
                                reasonForCreditNote: {
                                    $switch: {
                                        branches: [
                                            { case: { $eq: ["$productDetails.reasonForCreditNote", "defectiveStock"] }, then: "Defective Stock" },
                                            { case: { $eq: ["$productDetails.reasonForCreditNote", "expiredItem"] }, then: "Expired Item" },
                                            { case: { $eq: ["$productDetails.reasonForCreditNote", "outOfBoxComplaint"] }, then: "Out of Box Complaint" },
                                            { case: { $eq: ["$productDetails.reasonForCreditNote", "wrongProduct"] }, then: "Wrong Product" },
                                            { case: { $eq: ["$productDetails.reasonForCreditNote", "damagePackaging"] }, then: "Damage Packaging" },
                                            { case: { $eq: ["$productDetails.reasonForCreditNote", "excessQuantityProduct"] }, then: "Excess Quantity Product" },
                                            { case: { $eq: ["$productDetails.reasonForCreditNote", "other"] }, then: { $ifNull: ["$productDetails.otherReason", "Other"] } }
                                        ],
                                        default: "N/A"
                                    }
                                },
                                amount: "$productDetails.amount",
                                createdAt: 1
                            }
                        },
                        { $sort: { createdAt: -1 } },
                        {
                            $facet: {
                                data: [{ $skip: skip }, { $limit: limit }],
                                totalCount: [{ $count: "count" }]
                            }
                        }
                    ];
                    const creditResult = await CreditNote.aggregate(creditPipeline);
                    financialRegisters = creditResult[0].data || [];
                    totalCount = creditResult[0].totalCount[0]?.count || 0;
                    break;

                case "debit":
                    const debitPipeline = [
                        // Unwind products to show each product as separate row
                        { $unwind: { path: "$productDetails", preserveNullAndEmptyArrays: true } },
                        {
                            $project: {
                                debitNoteNo: "$debitNoteDetails.debitNoteNumber",
                                debitNoteDate: "$debitNoteDetails.debitNoteDate",
                                vendorName: "$vendorDetails.vendorName",
                                productName: "$productDetails.productName",
                                quantityDebited: "$productDetails.debitQuantity",
                                reasonForDebitNote: {
                                    $switch: {
                                        branches: [
                                            { case: { $eq: ["$productDetails.reasonForDebitNote", "defectiveStock"] }, then: "Defective Stock" },
                                            { case: { $eq: ["$productDetails.reasonForDebitNote", "expiredItem"] }, then: "Expired Item" },
                                            { case: { $eq: ["$productDetails.reasonForDebitNote", "outOfBoxComplaint"] }, then: "Out of Box Complaint" },
                                            { case: { $eq: ["$productDetails.reasonForDebitNote", "wrongProduct"] }, then: "Wrong Product" },
                                            { case: { $eq: ["$productDetails.reasonForDebitNote", "damagePackaging"] }, then: "Damage Packaging" },
                                            { case: { $eq: ["$productDetails.reasonForDebitNote", "excessQuantityProduct"] }, then: "Excess Quantity Product" },
                                            { case: { $eq: ["$productDetails.reasonForDebitNote", "other"] }, then: { $ifNull: ["$productDetails.otherReason", "Other"] } }
                                        ],
                                        default: "N/A"
                                    }
                                },
                                amount: "$productDetails.amount",
                                createdAt: 1
                            }
                        },
                        { $sort: { createdAt: -1 } },
                        {
                            $facet: {
                                data: [{ $skip: skip }, { $limit: limit }],
                                totalCount: [{ $count: "count" }]
                            }
                        }
                    ];
                    const debitResult = await DebitNote.aggregate(debitPipeline);
                    financialRegisters = debitResult[0].data || [];
                    totalCount = debitResult[0].totalCount[0]?.count || 0;
                    break;

                case "expense":
                    // Empty for now as expense register is not ready
                    financialRegisters = [];
                    totalCount = 0;
                    break;
            }

            // Format response based on register type
            let formattedRegisters;
            if (registerType === "sales") {
                formattedRegisters = financialRegisters.map((record, index) => ({
                    srNo: skip + index + 1,
                    customerName: record.customerName,
                    invoiceNumber: record.invoiceNumber,
                    invoiceDate: record.invoiceDate?.toISOString?.()?.split('T')[0] || 'N/A',
                    invoiceValue: `₹${record.invoiceValue?.toLocaleString('en-IN') || 0}`,
                    cgstPercent: `${record.cgst || 0}%`,
                    sgstPercent: `${record.sgst || 0}%`,
                    igstPercent: `${record.igst || 0}%`,
                    netGSTAmount: `₹${record.netGSTAmount?.toLocaleString('en-IN') || 0}`,
                    totalAmount: `₹${record.totalAmount?.toLocaleString('en-IN') || 0}`
                }));
            } else if (registerType === "purchase") {
                formattedRegisters = financialRegisters.map((record, index) => ({
                    srNo: skip + index + 1,
                    vendorName: record.vendorName,
                    poNumber: record.poNumber,
                    poDate: record.poDate?.toISOString?.()?.split('T')[0] || 'N/A',
                    poValue: `₹${record.poValue?.toLocaleString('en-IN') || 0}`,
                    cgstPercent: `${record.cgst || 0}%`,
                    sgstPercent: `${record.sgst || 0}%`,
                    igstPercent: `${record.igst || 0}%`,
                    netGSTAmount: `₹${record.netGSTAmount?.toLocaleString('en-IN') || 0}`,
                    totalAmount: `₹${record.totalAmount?.toLocaleString('en-IN') || 0}`
                }));
            } else if (registerType === "credit") {
                formattedRegisters = financialRegisters.map((record, index) => ({
                    srNo: skip + index + 1,
                    creditNoteNo: record.creditNoteNo,
                    creditNoteDate: record.creditNoteDate?.toISOString?.()?.split('T')[0] || 'N/A',
                    customerName: record.customerName,
                    productName: record.productName,
                    quantityCredited: record.quantityCredited,
                    reasonForCreditNote: record.reasonForCreditNote,
                    amount: `₹${record.amount?.toLocaleString('en-IN') || 0}`
                }));
            } else if (registerType === "debit") {
                formattedRegisters = financialRegisters.map((record, index) => ({
                    srNo: skip + index + 1,
                    debitNoteNo: record.debitNoteNo,
                    debitNoteDate: record.debitNoteDate?.toISOString?.()?.split('T')[0] || 'N/A',
                    vendorName: record.vendorName,
                    productName: record.productName,
                    quantityDebited: record.quantityDebited,
                    reasonForDebitNote: record.reasonForDebitNote,
                    amount: `₹${record.amount?.toLocaleString('en-IN') || 0}`
                }));
            } else {
                formattedRegisters = [];
            }

            const response = {
                financialRegisters: formattedRegisters,
                pagination: {
                    currentPage: page,
                    limit,
                    totalCount,
                    totalPages: Math.ceil(totalCount / limit),
                    hasNextPage: page < Math.ceil(totalCount / limit),
                    hasPrevPage: page > 1,
                    count: formattedRegisters.length
                }
            };

            ApiResponseHandler.success(req, res, response, `${registerType.charAt(0).toUpperCase() + registerType.slice(1)} Register fetched successfully`);
        } else {
            // Merged view - all registers combined
            const perCollectionLimit = limit * 2;

            const [salesResult, purchaseResult, debitResult, creditResult] = await Promise.all([
                SaleInvoice.aggregate([
                    {
                        $project: {
                            registerType: { $literal: "Sales" },
                            referenceNo: "$invoiceDetails.invoiceNumber",
                            partyName: "$customerDetails.customerName",
                            date: "$invoiceDetails.invoiceDate",
                            amount: "$pricingDetails.finalAmountIncludingGST",
                            justification: "$invoiceDetails.justification",
                            createdAt: 1
                        }
                    },
                    { $sort: { createdAt: -1 } },
                    {
                        $facet: {
                            data: [{ $limit: perCollectionLimit }],
                            totalCount: [{ $count: "count" }]
                        }
                    }
                ]),
                PurchaseOrder.aggregate([
                    {
                        $project: {
                            registerType: { $literal: "Purchase" },
                            referenceNo: "$purchaseOrderDetails.purchaseOrderNumber",
                            partyName: "$vendorDetails.vendorName",
                            date: "$purchaseOrderDetails.date",
                            amount: "$pricingDetails.finalAmountIncludingGST",
                            justification: "$purchaseOrderDetails.justification",
                            createdAt: 1
                        }
                    },
                    { $sort: { createdAt: -1 } },
                    {
                        $facet: {
                            data: [{ $limit: perCollectionLimit }],
                            totalCount: [{ $count: "count" }]
                        }
                    }
                ]),
                DebitNote.aggregate([
                    {
                        $project: {
                            registerType: { $literal: "Debit" },
                            referenceNo: "$debitNoteDetails.debitNoteNumber",
                            partyName: "$vendorDetails.vendorName",
                            date: "$debitNoteDetails.debitNoteDate",
                            amount: "$paymentStatus.purchaseOrderAmount",
                            justification: "$debitNoteDetails.justification",
                            createdAt: 1
                        }
                    },
                    { $sort: { createdAt: -1 } },
                    {
                        $facet: {
                            data: [{ $limit: perCollectionLimit }],
                            totalCount: [{ $count: "count" }]
                        }
                    }
                ]),
                CreditNote.aggregate([
                    {
                        $project: {
                            registerType: { $literal: "Credit" },
                            referenceNo: "$creditNoteDetails.creditNoteNumber",
                            partyName: "$customerDetails.customerName",
                            date: "$creditNoteDetails.creditNoteDate",
                            amount: "$paymentStatus.invoiceAmount",
                            justification: "$creditNoteDetails.justification",
                            createdAt: 1
                        }
                    },
                    { $sort: { createdAt: -1 } },
                    {
                        $facet: {
                            data: [{ $limit: perCollectionLimit }],
                            totalCount: [{ $count: "count" }]
                        }
                    }
                ])
            ]);

            totalCount = (salesResult[0].totalCount[0]?.count || 0) +
                         (purchaseResult[0].totalCount[0]?.count || 0) +
                         (debitResult[0].totalCount[0]?.count || 0) +
                         (creditResult[0].totalCount[0]?.count || 0);

            const mergedRecords = [
                ...(salesResult[0].data || []),
                ...(purchaseResult[0].data || []),
                ...(debitResult[0].data || []),
                ...(creditResult[0].data || [])
            ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            financialRegisters = mergedRecords.slice(skip, skip + limit);

            const formattedRegisters = financialRegisters.map((record, index) => ({
                srNo: skip + index + 1,
                registerType: record.registerType,
                referenceNo: record.referenceNo,
                partyName: record.partyName,
                date: record.date?.toISOString?.()?.split('T')[0] || 'N/A',
                amount: `₹${record.amount?.toLocaleString('en-IN') || 0}`,
                justification: record.justification || 'N/A',
            }));

            const response = {
                financialRegisters: formattedRegisters,
                pagination: {
                    currentPage: page,
                    limit,
                    totalCount,
                    totalPages: Math.ceil(totalCount / limit),
                    hasNextPage: page < Math.ceil(totalCount / limit),
                    hasPrevPage: page > 1,
                    count: formattedRegisters.length
                }
            };

            ApiResponseHandler.success(req, res, response, "Financial Registers fetched successfully");
        }
    } catch (err) {
        if (process.env.NODE_ENV === "development") console.log(err);
        ApiResponseHandler.error(req, res, err);
    }
};

module.exports = {
    getFinancialRegisters
};