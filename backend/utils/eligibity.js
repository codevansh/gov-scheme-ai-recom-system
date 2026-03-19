export const getEligibleSchemes = (user, schemes) => {

    return schemes.filter((scheme) => {

        if (!scheme.criteria) return false

        if (scheme.state.toLowerCase() !== 'all' && scheme.state.toLowerCase() !== user.state.toLowerCase()) { return false }

        if (scheme.criteria.min_age !== undefined && user.age < scheme.criteria.min_age) { return false }

        if (scheme.criteria.max_age !== undefined && user.age > scheme.criteria.max_age) { return false }

        if (scheme.criteria.category && scheme.criteria.category.length && !scheme.criteria.category.some(cat => cat.toLowerCase() === user.category.toLowerCase())) { return false }

        if (scheme.criteria.education_level && scheme.criteria.education_level.length && !scheme.criteria.education_level.some(edu => edu.toLowerCase() === user.education_level.toLowerCase())) { return false }

        return true
    })
}